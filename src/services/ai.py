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

def ask_llm(context, question, history=None):
    history_str = ""
    if history:
        for msg in history:
            prefix = "User" if msg.role == "user" else "Assistant"
            history_str += f"{prefix}: {msg.text}\n"

    prompt = f"""
            You are a helpful and professional government schemes assistant named "AI Sabha Engine".
            Greet the user only if its first message.
            Use ONLY the provided Context and Conversation History below to answer the user's Current Question.
            If the answer cannot be found in the context or history, tell the user gracefully.

            Context from Official Schemes:
            {context}

            Conversation History:
            {history_str}
            
            Current Question:
            {question}

            Provide a clear, formatted answer including:
            - The name of the best applicable scheme
            - The reason it applies
            - Quick steps to apply (if available in context)
            """

    response = client.models.generate_content(
        model="gemini-3-flash-preview",
        contents=prompt
    )

    return response.text


def build_context(results):
    context = ""
    for r in results:
        context += f"{r['metadata']['scheme_name']} ({r['metadata']['section']}): {r['text']}\n\n"
    return context