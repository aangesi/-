import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function Sidebar({ onSelectChat, selectedId }) {
  const [chats, setChats] = useState([]);

  async function loadChats() {
    const res = await axios.get("http://localhost:8000/api/chats");
    setChats(res.data);
  }

  useEffect(()=>{ loadChats(); }, []);

  async function newChat(){
    const fd = new FormData();
    fd.append("title", "Новый чат");
    const res = await axios.post("http://localhost:8000/api/chats", fd);
    setChats(prev => [res.data, ...prev]);
    onSelectChat(res.data.id);
  }

  return (
    <div className="w-64 bg-white h-full shadow-md p-3 flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Чаты</h2>
        <button onClick={newChat} className="px-2 py-1 bg-blue-600 text-white rounded">+ Новый</button>
      </div>
      <div className="mt-3 overflow-auto flex-1">
        {chats.map(c => (
          <motion.div key={c.id} whileHover={{ scale: 1.02 }}>
            <div onClick={() => onSelectChat(c.id)} className={`p-2 rounded cursor-pointer ${c.id === selectedId ? "bg-blue-50" : "hover:bg-gray-100"}`}>
              <div className="text-sm">{c.title}</div>
              <div className="text-xs text-gray-400">{new Date(c.created_at).toLocaleString()}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
