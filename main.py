import json
import os
from src.rag.embedder import load_model, create_embeddings
from src.rag.vector_store import create_index, save_index, load_index
from src.rag.retriever import search
from src.services.ai import ask_llm, build_context, extract_sources, evaluate_eligibility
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
    additional_info: Optional[str] = None

with open("src/data/chunks.json", "r", encoding="utf-8") as f:
    data = json.load(f)

with open("src/data/raw_data.json", "r", encoding="utf-8") as f:
    raw_schemes_data = json.load(f)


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

    results = search(model, index, data, query)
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
        results = evaluate_eligibility(profile.model_dump(), raw_schemes_data)
        return {"results": results}
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)