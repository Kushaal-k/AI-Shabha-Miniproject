def search(model, index, data, query, k=3):
    query_vec = model.encode([query])

    D, I = index.search(query_vec, k)

    results = []
    for i in I[0]:
        results.append(data[i]["text"])

    return results