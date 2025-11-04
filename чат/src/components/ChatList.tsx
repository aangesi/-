import React from 'react'
import { motion } from 'framer-motion'

interface ChatListProps {
  chats: { id: string; title: string }[]
  selectedChat: string
  onSelectChat: (id: string) => void
  onNewChat: () => void
}

const ChatList: React.FC<ChatListProps> = ({
  chats,
  selectedChat,
  onSelectChat,
  onNewChat,
}) => {
  return (
    <div className="flex flex-col h-full space-y-3 bg-gray-900 p-2 rounded-lg shadow-inner">
      <div className="flex justify-between items-center mb-4 px-2">
        <h2 className="text-xl font-semibold">Ваши чаты</h2>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onNewChat}
          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white shadow"
          type="button"
        >
          + Новый чат
        </motion.button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {chats.length === 0 ? (
          <p className="text-gray-500 text-sm text-center mt-10">
            Пока нет чатов
          </p>
        ) : (
          chats.map((chat) => (
            <motion.div
              key={chat.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectChat(chat.id)}
              className={`p-3 rounded-lg cursor-pointer transition-all shadow-sm ${
                chat.id === selectedChat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
              }`}
            >
              {chat.title}
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

export default ChatList
