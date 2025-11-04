import os
import requests
import base64
from dotenv import load_dotenv

load_dotenv()

GEMINI_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"

# для отладки можно временно печатать ключ (убери потом)
print("GEMINI_KEY:", bool(GEMINI_KEY), "MODEL:", GEMINI_MODEL)

def call_gemini_with_text(prompt_text: str, extra_contents: list | None = None):
    contents = []
    if extra_contents:
        contents.extend(extra_contents)
    contents.append({"parts": [{"text": prompt_text}]})
    payload = {"contents": contents}
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_KEY
    }
    resp = requests.post(GEMINI_URL, json=payload, headers=headers, timeout=60)
    resp.raise_for_status()
    return resp.json()

def image_stream_to_inlinepart(file_stream, mime_type: str):
    b = file_stream.read()
    b64 = base64.b64encode(b).decode("utf-8")
    return {"parts": [{"inline_data": {"mime_type": mime_type, "data": b64}}]}
