'use client';

import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';

// 定义消息类型
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [input, setInput] = useState('');
  // 初始状态不放欢迎语，改用“空状态”页面展示介绍
  const [messages, setMessages] = useState<Message[]>([]); 
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false); // 是否开始对话
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    if (!hasStarted) setHasStarted(true);

    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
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
        setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
        setConversationId(data.conversation_id);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '连接中断，请重试。' }]);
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

  // 快捷按钮组件
  const ActionBtn = ({ text, colorClass }: { text: string, colorClass: string }) => (
    <button 
      onClick={() => sendMessage(text)}
      disabled={isLoading}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all transform hover:-translate-y-0.5 border ${colorClass}`}
    >
      {text}
    </button>
  );

  return (
    <div className="flex flex-col h-screen bg-white text-gray-800 font-sans">
      <Head>
        <title>IronWill - AI 时间教官</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </Head>

      {/* 顶部导航 (极简) */}
      <div className="flex items-center justify-center h-14 border-b border-gray-100 bg-white/80 backdrop-blur-md fixed top-0 w-full z-10">
        <span className="font-semibold text-gray-700 tracking-wide">IronWill Coach</span>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-y-auto pt-16 pb-32 px-4 sm:px-0">
        <div className="max-w-2xl mx-auto">
          
          {/* 1. 功能介绍区 (未开始对话时显示) */}
          {!hasStarted && (
            <div className="mt-20 flex flex-col items-center text-center space-y-6 animate-fade-in-up">
              <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-3xl">👮‍♂️</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">我是你的铁血时间管理教官</h2>
              <p className="text-gray-500 max-w-md leading-relaxed">
                我不听借口，只看结果。无论你想做什么，只要发给我，我会把它拆解成<span className="text-gray-900 font-medium">2分钟内</span>能完成的动作。
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-sm mt-8">
                 <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-600 border border-gray-100">
                    "我要写论文，但不想动..."
                 </div>
                 <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-600 border border-gray-100">
                    "我要去健身，但好累..."
                 </div>
              </div>
            </div>
          )}

          {/* 2. 消息列表 */}
          <div className="space-y-6 py-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-[15px] leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
               <div className="flex justify-start">
                  <div className="bg-gray-50 text-gray-400 text-xs px-4 py-2 rounded-full flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                  </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* 底部输入区 (DeepSeek 风格悬浮) */}
      <div className="fixed bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent pb-6 pt-10 px-4">
        <div className="max-w-2xl mx-auto space-y-4">
          
          {/* 快捷按钮 */}
          <div className="flex justify-center gap-3 overflow-x-auto pb-1 no-scrollbar">
            <ActionBtn text="✅ 做好了" colorClass="bg-white text-green-600 border-green-200 hover:bg-green-50" />
            <ActionBtn text="😫 不想做" colorClass="bg-white text-red-500 border-red-200 hover:bg-red-50" />
            <ActionBtn text="❓ 不会做" colorClass="bg-white text-yellow-600 border-yellow-200 hover:bg-yellow-50" />
            <ActionBtn text="👀 教下我" colorClass="bg-white text-yellow-600 border-yellow-200 hover:bg-yellow-50" />
          </div>

          {/* 输入框容器 */}
          <div className="relative shadow-lg rounded-2xl bg-white border border-gray-200 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="告诉教官你想做什么..."
              disabled={isLoading}
              rows={1}
              className="w-full pl-5 pr-14 py-4 bg-transparent border-none focus:ring-0 resize-none outline-none text-gray-800 placeholder-gray-400 max-h-32"
              style={{ minHeight: '56px' }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 bottom-2 p-2 bg-gray-900 text-white rounded-xl hover:bg-black disabled:opacity-30 disabled:hover:bg-gray-900 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </div>
          
          <p className="text-center text-xs text-gray-400">IronWill AI Generated Content</p>
        </div>
      </div>
    </div>
  );
}