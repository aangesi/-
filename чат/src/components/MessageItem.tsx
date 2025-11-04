export default function MessageItem({m}) {
  const isUser = m.role === "user";
  return (
    <div className={`my-2 flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] p-3 rounded-lg ${isUser ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <div style={{whiteSpace:"pre-wrap"}}>{m.content}</div>
        {m.attachment && <div className="text-xs mt-2 text-gray-500">{m.attachment}</div>}
      </div>
    </div>
  )
}
