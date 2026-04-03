import React, { useRef, useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, Send, Shield, History, Sparkles } from 'lucide-react';
import { useChatStore } from '../store/useChatStore';
import { MessageBubble } from './MessageBubble';

const PREDEFINED_COMMANDS = [
  { cmd: '/clear', desc: 'Xóa lịch sử trò chuyện', icon: Sparkles },
  { cmd: '/mode text', desc: 'Chế độ trò chuyện', icon: BrainCircuit },
  { cmd: '/mode image', desc: 'Chế độ tạo ảnh', icon: Sparkles },
  { cmd: '/res 1K', desc: 'Độ phân giải 1024px', icon: Shield },
  { cmd: '/res 2K', desc: 'Độ phân giải 2048px', icon: Shield },
  { cmd: '/res 4K', desc: 'Độ phân giải 4096px', icon: Shield },
];

export const ChatModule = () => {
  const { 
    messages, 
    input, 
    isTyping, 
    mode, 
    imageSize, 
    setInput, 
    setMode, 
    setImageSize, 
    sendMessage,
    clearMessages
  } = useChatStore();
  
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    if (!input.trim() || !input.startsWith('/')) {
      // If not a command, suggest from history
      const history = Array.from(new Set(
        messages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .reverse()
      )).slice(0, 5);

      if (!input.trim()) return [];
      
      return history
        .filter(h => h.toLowerCase().includes(input.toLowerCase()))
        .map(h => ({ cmd: h, desc: 'From history', icon: History }));
    }

    // Suggest commands
    return PREDEFINED_COMMANDS.filter(c => 
      c.cmd.toLowerCase().startsWith(input.toLowerCase())
    );
  }, [input, messages]);

  useEffect(() => {
    setSelectedIndex(0);
    setShowSuggestions(suggestions.length > 0);
  }, [suggestions]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % suggestions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        applySuggestion(suggestions[selectedIndex].cmd);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    } else if (e.key === 'Enter') {
      handleSend();
    }
  };

  const applySuggestion = (cmd: string) => {
    const trimmedCmd = cmd.trim();
    
    if (trimmedCmd === '/clear') {
      clearMessages();
      setInput('');
    } else if (trimmedCmd === '/mode text') {
      setMode('text');
      setInput('');
    } else if (trimmedCmd === '/mode image') {
      setMode('image');
      setInput('');
    } else if (trimmedCmd.startsWith('/res ')) {
      const size = trimmedCmd.split(' ')[1] as any;
      if (['1K', '2K', '4K'].includes(size)) {
        setImageSize(size);
      }
      setInput('');
    } else if (trimmedCmd.startsWith('/')) {
      // Handle other potential commands or just clear if invalid
      if (trimmedCmd.startsWith('/mode ')) {
        const targetMode = trimmedCmd.split(' ')[1];
        if (targetMode === 'text' || targetMode === 'image') {
          setMode(targetMode);
        }
      }
      setInput('');
    } else {
      // It's a history item, just set it
      setInput(cmd);
    }
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleSend = () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    if (trimmedInput.startsWith('/')) {
      // Check if it's a known command
      const parts = trimmedInput.split(' ');
      const command = parts[0].toLowerCase();

      if (command === '/clear') {
        clearMessages();
        setInput('');
        return;
      }

      if (command === '/mode') {
        const targetMode = parts[1]?.toLowerCase();
        if (targetMode === 'text' || targetMode === 'image') {
          setMode(targetMode as 'text' | 'image');
          setInput('');
          return;
        }
      }

      if (command === '/res') {
        const size = parts[1]?.toUpperCase();
        if (['1K', '2K', '4K'].includes(size)) {
          setImageSize(size as '1K' | '2K' | '4K');
          setInput('');
          return;
        }
      }

      // If it starts with / but isn't a recognized command with valid params, 
      // we could either send it anyway or clear it. 
      // Let's clear it to prevent sending "broken" commands to the AI.
      setInput('');
      return;
    }

    sendMessage();
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto relative z-10">
      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 scroll-smooth scrollbar-hide">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in duration-1000">
            <div className="relative">
              <div className="w-24 h-24 rounded-[2.5rem] bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-2xl shadow-emerald-500/10">
                <BrainCircuit size={48} className="text-emerald-400 animate-pulse" />
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-black font-bold text-[10px] border-4 border-[#050505]">
                3.1
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-5xl font-bold tracking-tighter text-white/90 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/20">Trợ lý AI</h2>
              <p className="text-white/30 text-lg max-w-md mx-auto leading-relaxed font-light">
                Hỗ trợ giải đáp thắc mắc và tối ưu hóa thuật toán.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
              {['Giải thích thuật toán Dijkstra', 'Tối ưu hóa bài toán TSP', 'Viết code Python cho BFS', 'Phân tích độ phức tạp O(n)'].map((text, i) => (
                <button 
                  key={i}
                  onClick={() => setInput(text)}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-white/40 hover:bg-white/10 hover:text-white/80 transition-all text-left"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="pb-48">
          {messages.map((m, i) => (
            <MessageBubble key={i} message={m} />
          ))}
          {isTyping && (
            <div className="flex justify-start w-full mb-8">
              <div className="flex items-center gap-4 bg-emerald-500/5 border border-emerald-500/10 px-5 py-3 rounded-2xl backdrop-blur-md">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
                <span className="text-[10px] font-bold text-emerald-400/60 uppercase tracking-[0.2em]">Đang suy nghĩ...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className="absolute bottom-0 left-0 w-full p-6 sm:p-10 bg-gradient-to-t from-[#050505] via-[#050505]/95 to-transparent">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 backdrop-blur-md">
              <button 
                onClick={() => setMode('text')}
                className={`px-6 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'text' ? 'bg-white text-black shadow-lg shadow-white/10' : 'text-white/30 hover:text-white/60'}`}
              >
                Trò chuyện
              </button>
              <button 
                onClick={() => setMode('image')}
                className={`px-6 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'image' ? 'bg-white text-black shadow-lg shadow-white/10' : 'text-white/30 hover:text-white/60'}`}
              >
                Tạo ảnh
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              {mode === 'image' && (
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
                  <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Resolution</span>
                  <select 
                    value={imageSize}
                    onChange={(e) => setImageSize(e.target.value as any)}
                    className="bg-transparent text-[10px] font-bold text-emerald-400 focus:outline-none cursor-pointer"
                  >
                    <option value="1K">1024px</option>
                    <option value="2K">2048px</option>
                    <option value="4K">4096px</option>
                  </select>
                </div>
              )}
              <div className="flex items-center gap-2 text-[10px] font-mono text-white/20 uppercase tracking-widest">
                <Shield size={12} />
                <span>Bảo mật</span>
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className={`absolute -inset-1 bg-gradient-to-r ${mode === 'text' ? 'from-emerald-500/20 to-blue-500/20' : 'from-purple-500/20 to-pink-500/20'} rounded-[2.5rem] blur opacity-0 group-focus-within:opacity-100 transition duration-1000`}></div>
            
            {/* Autocomplete Suggestions */}
            <AnimatePresence>
              {showSuggestions && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full left-0 w-full mb-4 bg-black/80 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl z-50"
                >
                  <div className="p-2 max-h-64 overflow-y-auto scrollbar-hide">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => applySuggestion(s.cmd)}
                        onMouseEnter={() => setSelectedIndex(i)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left ${i === selectedIndex ? 'bg-white/10 text-white' : 'text-white/40 hover:bg-white/5'}`}
                      >
                        <div className={`p-2 rounded-xl ${i === selectedIndex ? 'bg-emerald-500 text-black' : 'bg-white/5 text-white/40'}`}>
                          <s.icon size={14} />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-bold font-mono">{s.cmd}</div>
                          <div className="text-[10px] opacity-50">{s.desc}</div>
                        </div>
                        {i === selectedIndex && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded-lg text-[8px] font-mono uppercase tracking-widest opacity-50">
                            <span>Enter</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative flex items-center">
              <input 
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onFocus={() => input.trim() && setShowSuggestions(suggestions.length > 0)}
                placeholder={mode === 'text' ? "Nhập câu hỏi tại đây..." : "Mô tả hình ảnh bạn muốn tạo..."}
                className={`w-full bg-white/[0.03] border ${mode === 'text' ? 'border-white/10' : 'border-purple-500/20'} rounded-[2rem] py-5 pl-8 pr-16 text-base text-white focus:outline-none focus:border-emerald-500/30 focus:bg-white/[0.05] transition-all placeholder:text-white/10 shadow-2xl backdrop-blur-xl`}
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className={`absolute right-3 p-3.5 rounded-2xl ${mode === 'text' ? 'bg-white text-black' : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'} hover:scale-105 active:scale-95 transition-all disabled:opacity-10 disabled:scale-100 shadow-xl`}
              >
                <Send size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-6 text-[9px] font-mono text-white/10 uppercase tracking-[0.3em]">
            <span>AI Assistant v3.1</span>
            <div className="w-1 h-1 rounded-full bg-white/10" />
            <span>Hệ thống sẵn sàng</span>
          </div>
        </div>
      </div>
    </div>
  );
};
