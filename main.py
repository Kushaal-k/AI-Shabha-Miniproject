import json
import os
from src.rag.embedder import load_model, create_embeddings
from src.rag.vector_store import create_index, save_index, load_index
from src.rag.retriever import search
from src.services.ai import ask_llm, build_context, extract_sources, evaluate_eligibility, rewrite_query, generate_profile_query
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class HistoryMessage(BaseModel):
    role: str
    text: str

class QueryRequest(BaseModel):
    query: str
    history: Optional[List[HistoryMessage]] = None

class UserProfile(BaseModel):
    age: int
    gender: str
    income: float
    category: str
    occupation: str
    state: str
    additional_info: Optional[str] = None
    top_k: Optional[int] = 15
    offset: Optional[int] = 0

with open("src/data/chunks.json", "r", encoding="utf-8") as f:
    data = json.load(f)

with open("src/data/raw_data.json", "r", encoding="utf-8") as f:
    raw_schemes_data = json.load(f)
    # Create a lookup dict for faster access
    schemes_lookup = {s["scheme_name"]: s for s in raw_schemes_data}


model = load_model()

INDEX_PATH = "src/data/faiss_index.bin"
if os.path.exists(INDEX_PATH):
    print("Loading pre-computed FAISS index...")
    index = load_index(INDEX_PATH)
else:
    print("Computing embeddings and creating FAISS index (this may take a minute)...")
    texts = [item["text"] for item in data]
    embeddings = create_embeddings(model, texts)
    index = create_index(embeddings)
    save_index(index, INDEX_PATH)
    print("FAISS index saved successfully.")


@app.post("/query")
def query_handler(req: QueryRequest):
    query = req.query
    history = req.history

    search_query = rewrite_query(query, history)
    print(f"Original query: {query} -> Rewritten for search: {search_query}")

    results = search(model, index, data, search_query)
    results = results[:3]
    if not results or len(results) == 0:
        return {
            "answer" : "Sorry, I couldn't find relevant information in the official documents about this scheme.",
            "confidence": "low",
            "sources": []
        }

    context = build_context(results)
    answer = ask_llm(context, query, history)
    sources = extract_sources(results)

    return {
        "answer": answer,
        "sources": sources,
        "confidence": "high"
    }

@app.post("/check-eligibility")
def eligibility_handler(profile: UserProfile):
    try:
        # 1. Generate search query from profile
        profile_dict = profile.model_dump()
        search_query = generate_profile_query(profile_dict)
        print(f"Eligibility Search Query: {search_query}")

        # 2. Retrieve candidate chunks (ask for more to account for duplicates and sections)
        # We want top_k unique schemes, so we fetch more chunks initially
        fetch_k = (profile.top_k + profile.offset) * 3
        candidate_chunks = search(model, index, data, search_query, k=fetch_k)
        
        # 3. Get unique scheme names from chunks, respecting offset and limit
        seen_schemes = set()
        candidate_names = []
        for chunk in candidate_chunks:
            name = chunk["metadata"]["scheme_name"]
            if name not in seen_schemes:
                seen_schemes.add(name)
                candidate_names.append(name)
        
        # Apply offset and limit to unique names
        paginated_names = candidate_names[profile.offset : profile.offset + profile.top_k]
        
        # 4. Prepare candidate data for LLM
        candidates_for_llm = []
        for name in paginated_names:
            if name in schemes_lookup:
                scheme = schemes_lookup[name]
                candidates_for_llm.append({
                    "scheme_name": name,
                    "eligibility": scheme.get("eligibility", "Not specified")
                })

        # 5. Evaluate with LLM
        results = evaluate_eligibility(profile_dict, candidates_for_llm)
        
        # 6. Enrich results with full details
        # Create a normalized lookup for robustness
        norm_lookup = {k.lower().strip(): v for k, v in schemes_lookup.items()}
        
        for res in results:
            name = res.get("scheme_name", "")
            lookup_key = name.lower().strip()
            
            if lookup_key in norm_lookup:
                scheme = norm_lookup[lookup_key]
                res["details"] = {
                    "description": scheme.get("description", ""),
                    "benefits": scheme.get("benefits", ""),
                    "eligibility": scheme.get("eligibility", ""),
                    "documents": scheme.get("documents", ""),
                    "application": scheme.get("application", ""),
                    "ministry": scheme.get("ministry", ""),
                    "tags": scheme.get("tags", []),
                }
                res["url"] = scheme.get("url", "#")
            else:
                print(f"Warning: No details found for scheme: {name}")
                res["details"] = None
        
        # 7. Metadata and Response
        # We assume there are more if we hit our fetch limit
        has_more_in_index = len(candidate_chunks) >= fetch_k
        
        return {
            "results": results,
            "meta": {
                "total_candidates_found": len(candidate_names),
                "offset": profile.offset,
                "limit": profile.top_k,
                "has_more": has_more_in_index and profile.offset + profile.top_k < 100 # cap at 100 for safety
            }
        }
    except Exception as e:
        print(f"Error in eligibility handler: {e}")
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)