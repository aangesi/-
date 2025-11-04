from fastapi import FastAPI, UploadFile, Form, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from uuid import uuid4
from .db import create_chat, list_chats, save_message, get_messages, delete_chat_messages
from .ai_client import call_gemini_with_text, image_stream_to_inlinepart
from .utils import save_uploaded_file, extract_text_from_pdf, make_image_preview
import os
import traceback

app = FastAPI(title="AI Chat Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/api/chats")
def api_list_chats():
    return list_chats()

@app.post("/api/chats")
def api_create_chat(title: str = Form("Новый чат")):
    chat_id = str(uuid4())
    create_chat(chat_id, title)
    return {"id": chat_id, "title": title}

@app.get("/api/chats/{chat_id}")
def api_get_chat(chat_id: str):
    return {"messages": get_messages(chat_id)}

@app.post("/api/chats/{chat_id}/clear")
def api_clear_chat(chat_id: str):
    delete_chat_messages(chat_id)
    return {"status": "ok"}

@app.post("/api/chat")
async def api_chat(
    chat_id: str = Form(...),
    text: str = Form(""),
    file: UploadFile | None = File(None)
):
    # Убедимся, что чат существует
    create_chat(chat_id, title="Чат")

    attachment_info = None
    extra = []

    # Если пользователь прикрепил файл
    if file:
        filename = f"{uuid4().hex}_{file.filename}"
        file_bytes = await file.read()

        upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
        os.makedirs(upload_dir, exist_ok=True)
        saved_path = os.path.join(upload_dir, filename)
        with open(saved_path, "wb") as f:
            f.write(file_bytes)

        attachment_info = filename

        # Определяем тип файла и добавляем в extra для Gemini
        if file.content_type and file.content_type.startswith("image/"):
            with open(saved_path, "rb") as fstream:
                extra.append(image_stream_to_inlinepart(fstream, file.content_type))
        elif file.content_type == "application/pdf" or filename.lower().endswith(".pdf"):
            text_from_pdf = extract_text_from_pdf(saved_path)
            if text_from_pdf:
                extra.append({"parts":[{"text": "[PDF FILE START]\n" + text_from_pdf + "\n[PDF FILE END]"}]})
        elif file.content_type and file.content_type.startswith("text/"):
            with open(saved_path, "r", encoding="utf-8", errors="ignore") as ff:
                txt = ff.read()
            extra.append({"parts":[{"text": "[ATTACHED TEXT]\n" + txt}]})

    # Сохраняем сообщение пользователя
    save_message(chat_id, "user", text, attachment_info)

    # Запрос к Gemini
    try:
        resp = call_gemini_with_text(text, extra_contents=extra if extra else None)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

    # Разбор ответа модели
    ai_text = ""
    try:
        parts = resp.get("candidates", [{}])[0].get("content", {}).get("parts", [])
        if not parts and "outputs" in resp:
            for out in resp.get("outputs", []):
                if "content" in out:
                    for p in out["content"].get("parts", []):
                        ai_text += p.get("text", "")
        else:
            for p in parts:
                ai_text += p.get("text", "") if isinstance(p, dict) else ""
    except Exception as e:
        print("Ошибка разбора ответа:", e)
        print(resp)

    # Сохраняем ответ ассистента
    save_message(chat_id, "assistant", ai_text, None)

    return {"ai_response": ai_text, "messages": get_messages(chat_id)}
