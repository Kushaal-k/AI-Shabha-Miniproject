import json
from src.rag.embedder import load_model, create_embeddings
from src.rag.vector_store import create_index
from src.rag.retriever import search
from src.services.ai import ask_llm, build_context, extract_sources
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str

with open("src/data/chunks.json", "r", encoding="utf-8") as f:
    data = json.load(f)

texts = [item["text"] for item in data]

model = load_model()

embeddings = create_embeddings(model, texts)

index = create_index(embeddings)


@app.post("/query")
def query_handler(req: QueryRequest):
    query = req.query

    results = search(model, index, data, query)
    results = results[:3]
    if not results or len(results) == 0:
        return {
            "answer" : "Sorry, I couldn't find relevant information",
            "confidence": "low"
        }

    context = build_context(results)
    answer = ask_llm(context, query)
    sources = extract_sources(results)

    return {
        "answer": answer,
        "sources": sources,
        "confidence": "high"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)