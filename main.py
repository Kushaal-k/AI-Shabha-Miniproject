import json
from src.rag.embedder import load_model, create_embeddings
from src.rag.vector_store import create_index
from src.rag.retriever import search

with open("src/data/chunks.json", "r", encoding="utf-8") as f:
    data = json.load(f)

texts = [item["text"] for item in data]

model = load_model()

embeddings = create_embeddings(model, texts)

index = create_index(embeddings)

while True:
    query = input("Ask: ")

    results = search(model, index, data, query)

    print("\nTop Results:\n")
    for r in results:
        print("-", r)