import { useState } from "react";
import Sidebar from "../components/Sidebar";
import dynamic from "next/dynamic";


const ChatWindow = dynamic(() => import("../components/ChatWindow"), { ssr: false });

export default function Home() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  return (
    <div className="flex h-screen">
      <Sidebar onSelectChat={(id)=>setSelectedChat(id)} selectedId={selectedChat} />
      {selectedChat ? <ChatWindow chatId={selectedChat} /> : (
        <div className="flex-1 flex items-center justify-center text-gray-500">Выберите чат или создайте новый</div>
      )}
    </div>
  );
}
