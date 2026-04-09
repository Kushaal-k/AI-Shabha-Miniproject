from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# The client gets the API key from the environment variable `GEMINI_API_KEY`.
client = genai.Client(api_key=GEMINI_API_KEY)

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
        model="gemini-3-flash-preview",
        contents=prompt
    )

    return response.text


def build_context(results):
    context = ""
    for r in results:
        context += f"{r['metadata']['scheme_name']} ({r['metadata']['section']}): {r['text']}\n\n"
    return context