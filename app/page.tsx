'use client';

import { useState, useRef, useEffect } from 'react';

// 定义消息类型
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: '我是你的时间教官 IronWill。想偷懒？先问问我同不同意。告诉我，你现在想做什么？' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  
  // 自动滚动到底部
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 发送消息的核心函数
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // 1. 添加用户消息到界面
    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // 2. 调用我们在 Step 3 写的后端接口 (不是直接调 Dify)
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: text,
          conversation_id: conversationId 
        }),
      });

      const data = await res.json();

      if (data.answer) {
        // 3. 添加 AI 回复到界面
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
        // 4. 保存对话 ID，保证上下文连贯
        setConversationId(data.conversation_id);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '教官掉线了，请刷新重试。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-50 border-x border-gray-200">
      {/* 顶部标题 */}
      <div className="p-4 bg-gray-900 text-white flex items-center justify-between shadow-md z-10">
        <h1 className="font-bold text-lg">👮 IronWill 教练</h1>
        <span className="text-xs bg-red-600 px-2 py-1 rounded">在线监督</span>
      </div>

      {/* 消息列表区域 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg text-sm shadow-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-500 text-xs px-3 py-2 rounded-lg animate-pulse">
              正在思考...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 底部操作区 */}
      <div className="p-3 bg-white border-t border-gray-200">
        {/* 快捷按钮组 */}
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          <button 
            onClick={() => sendMessage("好了")}
            disabled={isLoading}
            className="flex-shrink-0 bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-green-100 active:scale-95 transition"
          >
            ✅ 好了
          </button>
          <button 
             onClick={() => sendMessage("不想做")}
             disabled={isLoading}
             className="flex-shrink-0 bg-red-50 text-red-700 border border-red-200 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-red-100 active:scale-95 transition"
          >
            😫 不想做
          </button>
          <button 
             onClick={() => sendMessage("不会做")}
             disabled={isLoading}
             className="flex-shrink-0 bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-yellow-100 active:scale-95 transition"
          >
            ❓ 不会做
          </button>
          <button 
             onClick={() => sendMessage("不会做")}
             disabled={isLoading}
             className="flex-shrink-0 bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-yellow-100 active:scale-95 transition"
          >
            👀 教我
          </button>
        </div>

        {/* 输入框 */}
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你的任务..."
            disabled={isLoading}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}