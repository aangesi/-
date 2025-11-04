import React, { useState, useEffect } from 'react';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import axios from 'axios';

const App: React.FC = () => {
  const [selectedChat, setSelectedChat] = useState<string>('');
  const [chats, setChats] = useState<{ id: string; title: string }[]>([]);

  useEffect(() => {
    axios.get('http://localhost:8000/api/chats')
      .then(res => setChats(res.data))
      .catch(() => console.warn('Ошибка загрузки чатов'));
  }, []);

  const handleNewChat = () => {
    axios.post('http://localhost:8000/api/chats', { title: 'Новый чат' })
      .then(res => {
        setChats(prev => [...prev, res.data]);
        setSelectedChat(res.data.id);
      })
      .catch(() => console.error('Ошибка создания чата'));
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden">
      {/* Левая панель */}
      <div className="w-1/4 border-r border-gray-700 p-4 flex flex-col">
        <ChatList
          chats={chats}
          selectedChat={selectedChat}
          onSelectChat={setSelectedChat}
          onNewChat={handleNewChat}
        />
      </div>

      {/* Правая панель */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <ChatWindow chatId={selectedChat} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-lg">
            Выберите чат или создайте новый
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
