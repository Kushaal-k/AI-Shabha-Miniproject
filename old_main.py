import json
from src.rag.embedder import load_model, create_embeddings
from src.rag.vector_store import create_index
from src.rag.retriever import search
from src.services.ai import ask_llm, build_context

with open("src/data/chunks.json", "r", encoding="utf-8") as f:
    data = json.load(f)

texts = [item["text"] for item in data]

model = load_model()

embeddings = create_embeddings(model, texts)

index = create_index(embeddings)


while True:
    query = input("Ask: ")
    if query == "exit" :
        break

    results = search(model, index, data, query)

    results = results[:3]

    context = build_context(results)

    answer = ask_llm(context, query)

    print("\nAI Answer: \n")
    print(answer)