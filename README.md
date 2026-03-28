# 📘 AI Sabha — Policy Explainer RAG System

> A production-grade AI system that answers questions about Indian government schemes using Retrieval-Augmented Generation (RAG).

---

## 🚀 Overview

AI Sabha is an intelligent assistant designed to simplify access to government schemes in India.

Instead of searching through long documents, users can ask natural language questions like:

* *“Who is eligible for PM-KISAN?”*
* *“What benefits does PM-JAY provide?”*

The system retrieves relevant information from structured data and generates accurate, contextual answers.

---

## 🧠 Core Idea

This project implements a **Retrieval-Augmented Generation (RAG)** pipeline:

```text
User Query → Embedding → Vector Search → Relevant Chunks → LLM → Final Answer
```

---

## ⚙️ Features

* 📂 Structured dataset of government schemes
* 🔍 Semantic search using embeddings
* ⚡ Fast retrieval using FAISS
* 🤖 Context-aware answer generation (RAG)
* 🧩 Modular backend architecture (scalable)
* 📊 Metadata-based filtering (scheme + section)

---

## 🏗️ Tech Stack

| Layer       | Technology             |
| ----------- | ---------------------- |
| Language    | Python                 |
| Embeddings  | sentence-transformers  |
| Vector DB   | FAISS                  |
| Backend     | FastAPI (planned)      |
| Data Format | JSON                   |
| AI Model    | LLM (to be integrated) |

---

## 📁 Project Structure

```bash
ai-sabha/
│
├── data/
│   ├── raw_schemes.json
│   ├── chunks.json
│
├── embeddings/
│   
│
├── retrieval/
│   ├── search.py
│
├── api/ (planned)
│   ├── main.py
│
├── README.md
```

---

## 📊 Dataset Format

Each scheme is broken into **chunks** for efficient retrieval:

```json
{
  "id": "pmkisan-elig",
  "metadata": {
    "scheme_name": "PM-KISAN",
    "section": "eligibility"
  },
  "text": "PM-KISAN eligibility includes landholding farmers..."
}
```

---

## 🔄 Pipeline Breakdown

### 1. Data Collection

* Government schemes manually curated
* Clean structured JSON format

### 2. Chunking

* Each section → one chunk
* Metadata added for filtering

### 3. Embeddings

* Text converted into vectors using sentence-transformers

### 4. Vector Search (FAISS)

* Stores embeddings
* Performs similarity search

### 5. Retrieval

* Top-k relevant chunks selected based on query

### 6. (Upcoming) LLM Integration

* Context + query → final answer

---

## 🧪 Example Flow

```text
Query:
"Who is eligible for PM-KISAN?"

↓

Embedding generated

↓

FAISS retrieves:
- PM-KISAN eligibility chunk

↓

(LLM step)
Answer generated:
"All landholding farmers with cultivable land are eligible..."
```

---

## 🛠️ Setup Instructions

### 1. Clone Repository

```bash
git clone https://github.com/your-username/ai-sabha.git
cd ai-sabha
```

### 2. Install Dependencies

```bash
pip install sentence-transformers faiss-cpu
```

### 3. Generate Embeddings

```bash
python embeddings/generate_embeddings.py
```

### 4. Run Retrieval Test

```bash
python retrieval/search.py
```

---

## 📈 Current Status

| Component       | Status         |
| --------------- | -------------- |
| Data Collection | ✅ Completed    |
| Chunking        | ✅ Completed    |
| Embeddings      | 🔄 In Progress |
| FAISS           | 🔄 In Progress |
| Retrieval       | 🔄 In Progress |
| LLM Integration | ⏳ Pending      |
| API             | ⏳ Pending      |
| Frontend        | ⏳ Pending      |

---

## 🎯 Future Improvements

* 🔗 Add LLM for answer generation
* 🧠 Eligibility checker (rule-based + AI hybrid)
* 🌐 FastAPI backend with REST endpoints
* 💬 Chat-based UI
* 📚 Add more schemes for better coverage
* 📌 Source citation in answers

---

## 💡 Why This Project Matters

Government schemes are often:

* Hard to discover
* Difficult to understand
* Poorly structured

AI Sabha solves this by:

* Making information searchable
* Providing clear answers
* Reducing user friction

---

## ⚠️ Disclaimer

This project is for educational and informational purposes.
Users should verify scheme details from official government sources.

---

## ⭐ If you like this project

Give it a star. It helps.
