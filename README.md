# 🏛️ AI Sabha — Policy Explainer RAG System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100.0+-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.0+-61DAFB.svg)](https://reactjs.org/)

**AI Sabha** is a production-grade intelligent assistant designed to democratize access to Indian government schemes. By leveraging **Retrieval-Augmented Generation (RAG)**, it provides accurate, context-aware answers to natural language queries, helping citizens navigate complex policy documents with ease.

---

## 🚀 Overview

Navigating government policies can be overwhelming due to dense documentation and fragmented information. AI Sabha solves this by providing a unified, conversational interface where users can ask questions like:

* 📝 *"Who is eligible for PM-KISAN?"*
* 🏥 *"What benefits does PM-JAY provide for surgeries?"*
* 🎓 *"How can I apply for the Post-Matric Scholarship?"*

The system retrieves the most relevant policy sections from a curated vector database and uses a Large Language Model (LLM) to synthesize a clear, actionable response.

---

## 🧠 Technical Architecture

AI Sabha utilizes a modern RAG pipeline to ensure accuracy and minimize hallucinations.

```mermaid
graph TD
    User((User)) -->|Query| Frontend[React Frontend]
    Frontend -->|POST /query| Backend[FastAPI Backend]
    Backend -->|Embed Query| Embedder[Sentence Transformers]
    Embedder -->|Vector Search| FAISS[FAISS Vector DB]
    FAISS -->|Relevant Chunks| Backend
    Backend -->|Context + History| LLM[Gemini 1.5 Flash]
    LLM -->|Synthesized Answer| Backend
    Backend -->|Response + Sources| Frontend
```

---

## ✨ Key Features

* 🔍 **Semantic Search:** Understands the intent behind queries, not just keywords.
* 🤖 **Context-Aware Answers:** Uses Gemini 1.5 Flash for high-quality, professional responses.
* 📚 **Source Attribution:** Always cites which scheme and section the information was pulled from.
* ⚡ **High Performance:** Powered by FAISS for near-instant retrieval across thousands of document chunks.
* 🎨 **Premium UI:** A sleek, responsive dashboard built with React and modern CSS techniques.
* 💬 **Conversation History:** Maintains context across multiple follow-up questions.

---

## 🛠️ Tech Stack

### Backend
- **Core:** Python 3.10+, FastAPI
- **Embeddings:** `sentence-transformers` (all-MiniLM-L6-v2)
- **Vector Store:** FAISS (Facebook AI Similarity Search)
- **LLM:** Google Gemini 1.5 Flash
- **Environment:** `python-dotenv`, `uvicorn`

### Frontend
- **Framework:** React 18 (TypeScript)
- **Styling:** Vanilla CSS (Custom Design System)
- **Icons:** Lucide React
- **Build Tool:** Vite

---

## 📂 Project Structure

```text
ai-sabha/
├── frontend/               # React + Vite Frontend
│   ├── src/
│   │   ├── components/     # UI Components
│   │   ├── App.tsx         # Main Application Logic
│   │   └── index.css       # Global Styles & Design Tokens
├── src/                    # Backend Source Code
│   ├── data/               # Raw and Processed Datasets
│   ├── rag/                # RAG Implementation (Embedder, Retriever)
│   └── services/           # External API Integrations (Gemini)
├── main.py                 # FastAPI Entry Point
├── requirements.txt        # Backend Dependencies
└── .env                    # Environment Variables (API Keys)
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.10 or higher
- Node.js & npm
- Google Gemini API Key

### 1. Backend Setup
```bash
# Clone the repository
git clone https://github.com/your-username/ai-sabha.git
cd ai-sabha

# Create a virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Create a .env file and add:
# GEMINI_API_KEY=your_api_key_here
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

---

## 🏃 Running the Application

### Start Backend
```bash
# From the root directory
python main.py
```
*The API will be available at `http://localhost:8000`*

### Start Frontend
```bash
# From the frontend directory
npm run dev
```
*The UI will be available at `http://localhost:5173`*

---

## 📈 Roadmap

- [x] RAG Pipeline Implementation
- [x] FastAPI Integration
- [x] Basic React Frontend
- [ ] Multi-lingual support (Hindi, Tamil, etc.)
- [ ] Real-time document ingestion (PDF upload)
- [ ] Voice interface for accessibility
- [ ] Deployment to Cloud (AWS/GCP)

---

## ⚖️ Disclaimer

AI Sabha is an AI-powered assistant. While it strives for accuracy by citing official documents, users are encouraged to verify critical information from official government portals.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## ⭐️ Support

If you find this project useful, please consider giving it a ⭐ on GitHub!
