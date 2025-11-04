import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Send, Image as ImageIcon, FileText, X } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachment?: string | null;
  localPreview?: string | null;
}

interface ChatWindowProps {
  chatId: string;
}

const isImageFilename = (name?: string | null) =>
  !!name && /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name);

const ChatWindow: React.FC<ChatWindowProps> = ({ chatId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesRef = useRef<Message[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  async function loadMessages() {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/chats/${chatId}`);
      setMessages(res.data.messages || []);
      scrollToBottom();
    } catch (err) {
      console.error("Ошибка загрузки сообщений:", err);
    }
  }

  useEffect(() => {
    loadMessages();
  }, [chatId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);

    if (selected && selected.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target?.result as string);
      reader.readAsDataURL(selected);
    } else {
      setPreview(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
  };

  async function send() {
    if (!text.trim() && !file) return;

    setLoading(true);

    const tempId = "temp-" + Date.now();
    const tempMessage: Message = {
      id: tempId,
      role: "user",
      content: text,
      attachment: file ? file.name : null,
      localPreview: preview || null,
    };

    setMessages((prev) => {
      const next = [...prev, tempMessage];
      messagesRef.current = next;
      return next;
    });
    scrollToBottom();

    const fd = new FormData();
    fd.append("chat_id", chatId);
    fd.append("text", text);
    if (file) fd.append("file", file);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/chat", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const serverMessages: Message[] = res.data.messages || [];

      const merged: Message[] = serverMessages.map((srvMsg) => {
        const localCandidate = messagesRef.current.find(
          (m) =>
            m.localPreview &&
            m.role === "user" &&
            ((m.attachment && srvMsg.attachment && m.attachment === srvMsg.attachment) ||
              (m.content && srvMsg.content && m.content === srvMsg.content))
        );
        if (localCandidate) {
          return { ...srvMsg, localPreview: localCandidate.localPreview };
        }
        return srvMsg;
      });

      setMessages(merged);
      messagesRef.current = merged;
      scrollToBottom();
    } catch (err) {
      console.error("Ошибка отправки:", err);
    } finally {
      setText("");
      setFile(null);
      setPreview(null);
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-2xl"
         style={{ fontFamily: "'Poppins', Arial, sans-serif", background: "linear-gradient(135deg, #ffe6f0, #ffd6eb)" }}>
      
      <h1 className="text-3xl text-pink-500 mb-6 text-center font-bold" style={{ textShadow: "1px 1px 4px rgba(255, 182, 193, 0.5)" }}>
        Чат с ИИ
      </h1>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#fff0f6] rounded-xl shadow-inner">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className={`max-w-[80%] p-3 rounded-2xl shadow-md break-words ${
              msg.role === "user"
                ? "bg-pink-400 self-end ml-auto text-white"
                : "bg-pink-100 self-start mr-auto text-pink-900"
            }`}
          >
            {msg.attachment && (
              <div className="mb-2">
                {msg.localPreview ? (
                  <img src={msg.localPreview} alt="attachment" className="rounded-lg max-w-full" />
                ) : isImageFilename(msg.attachment) ? (
                  <img src={`http://127.0.0.1:8000/uploads/${msg.attachment}`} alt="attachment" className="rounded-lg max-w-full" />
                ) : (
                  <div className="flex items-center gap-2 bg-pink-200 px-3 py-2 rounded-lg text-sm">
                    <FileText size={16} /> {msg.attachment}
                  </div>
                )}
              </div>
            )}
            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
          </motion.div>
        ))}
        <div ref={scrollRef} />
      </div>

      {file && (
        <div className="flex items-center gap-3 p-2 bg-pink-50 rounded-xl my-3">
          {preview ? (
            <img src={preview} alt={file.name} className="w-16 h-16 object-cover rounded-lg" />
          ) : (
            <div className="w-16 h-16 flex items-center justify-center bg-pink-200 rounded-lg text-sm">Файл</div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm text-pink-700 truncate">{file.name}</div>
          </div>
          <button type="button" onClick={removeFile} className="text-pink-500 hover:text-pink-400 ml-2">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-3 mt-2">
        <label className="cursor-pointer flex items-center gap-2 bg-pink-100 hover:bg-pink-200 transition rounded-xl p-2">
          <ImageIcon size={20} />
          <input accept="image/*" type="file" className="hidden" onChange={handleFileChange} />
        </label>

        <input
          type="text"
          placeholder="Введите сообщение..."
          className="flex-1 px-4 py-2 rounded-xl border border-pink-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-300 outline-none transition text-pink-900"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />

        <button
          onClick={send}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-semibold transition ${
            loading ? "bg-pink-200 cursor-not-allowed" : "bg-pink-400 hover:bg-pink-500 text-white"
          }`}
        >
          <Send size={18} />
          <span>Отправить</span>
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
