import os
from pathlib import Path
from PyPDF2 import PdfReader
from PIL import Image

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)

def save_uploaded_file(upload_file, filename: str):
    target = os.path.join(UPLOAD_DIR, filename)
    with open(target, "wb") as f:
        f.write(upload_file.read())
    return target

def extract_text_from_pdf(path: str) -> str:
    try:
        reader = PdfReader(path)
        texts = []
        for p in reader.pages:
            texts.append(p.extract_text() or "")
        return "\n".join(texts)
    except Exception:
        return ""

def make_image_preview(path: str, max_size=(800,800)):
    try:
        im = Image.open(path)
        im.thumbnail(max_size)
        preview_path = path + ".preview.jpg"
        im.save(preview_path, format="JPEG", quality=75)
        return preview_path
    except Exception:
        return None
