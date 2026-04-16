from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=GEMINI_API_KEY)

def extract_sources(results):
    sources = []
    seen = set()

    for r in results:
        scheme = r["metadata"]["scheme_name"]
        section = r["metadata"]["section"]

        key = (scheme, section)

        if key not in seen:
            seen.add(key)
            sources.append({
                "scheme": scheme,
                "section": section
            })

    return sources

def ask_llm(context, question):
    prompt = f"""
            You are a helpful government schemes assistant.

            Use ONLY the context below to answer.

            Context:
            {context}

            Question:
            {question}

            Give:
            - Best scheme
            - Reason
            - Steps to apply
            """

    response = client.models.generate_content(
        model="gemini-3.1-flash-lite-preview",
        contents=prompt
    )

    return response.text


def build_context(results):
    context = ""
    for r in results:
        context += f"{r['metadata']['scheme_name']} ({r['metadata']['section']}): {r['text']}\n\n"
    return context