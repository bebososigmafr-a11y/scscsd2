
import React, { useEffect, useRef } from 'react';
import { Send, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '../types';

interface ChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

const Chat: React.FC<ChatProps> = ({ messages, onSendMessage }) => {
  const [input, setInput] = React.useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0f1d]/60 backdrop-blur-md border-l border-white/5">
      <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-black/20">
        <Hash size={14} className="text-blue-500" />
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Live Chat</h3>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div 
              key={msg.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 group"
            >
              <img src={msg.avatar} className="w-8 h-8 rounded-lg object-cover border border-white/10 shrink-0" alt="" />
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-black ${msg.isWinner ? 'text-yellow-500' : 'text-slate-300'}`}>
                    {msg.user}
                  </span>
                  <span className="text-[9px] text-slate-600 font-medium">{msg.time}</span>
                </div>
                <p className="text-[12px] text-slate-400 leading-relaxed break-words">
                  {msg.text}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-white/5 bg-black/40">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Say something..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50 transition-colors"
          />
          <button 
            type="submit"
            className="absolute right-2 p-1.5 text-blue-500 hover:text-blue-400 transition-colors"
          >
            <Send size={14} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
