import json
from src.rag.embedder import load_model, create_embeddings
from src.rag.vector_store import create_index
from src.rag.retriever import search
from src.services.ai import ask_llm, build_context

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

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

    context = build_context(results)
    answer = ask_llm(context, query)

    return {
        "answer": answer
    }