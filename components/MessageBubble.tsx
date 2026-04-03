import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, ChevronDown, ChevronRight, Eye, Copy, Check } from 'lucide-react';
import Markdown from 'react-markdown';
import { CodeSandbox } from './CodeSandbox';
import { TopologicalVisualizer } from './TopologicalVisualizer';

export const MessageBubble = ({ message }: { message: any }) => {
  const [isThoughtExpanded, setIsThoughtExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full mb-10 group`}
    >
      <div className={`max-w-[90%] sm:max-w-[80%] ${isUser ? 'bg-white/5 border border-white/10' : 'bg-transparent'} p-5 rounded-3xl transition-all hover:bg-white/[0.07] relative`}>
        {!isUser && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <BrainCircuit size={18} className="text-black" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white/80 tracking-tight">VINA-AI QUANTUM</span>
                <span className="text-[9px] font-mono text-emerald-400/50 uppercase tracking-widest">Processing...</span>
              </div>
            </div>
            <button 
              onClick={handleCopy}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white/80 hover:bg-white/10 transition-all"
              title="Sao chép câu trả lời"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            </button>
          </div>
        )}
        
        {message.thoughtProcess && !isUser && (
          <div className="mb-5 border border-emerald-500/10 rounded-2xl overflow-hidden bg-emerald-500/[0.02] backdrop-blur-sm">
            <button 
              onClick={() => setIsThoughtExpanded(!isThoughtExpanded)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-[10px] font-mono text-emerald-400/60 hover:bg-emerald-500/5 transition-colors"
            >
              <span className="flex items-center gap-2 uppercase tracking-widest font-bold">
                {isThoughtExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                Internal Reasoning
              </span>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                <span className="opacity-40 text-[8px]">{isThoughtExpanded ? 'COLLAPSE' : 'EXPAND'}</span>
              </div>
            </button>
            <AnimatePresence>
              {isThoughtExpanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-4 py-4 border-t border-emerald-500/10 text-[11px] font-mono text-white/50 whitespace-pre-wrap bg-black/40 leading-relaxed italic"
                >
                  {message.thoughtProcess}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <div className={`prose prose-invert prose-sm max-w-none font-sans ${isUser ? 'text-white' : 'text-white/95'} leading-relaxed tracking-tight`}>
          {message.type === 'image' && message.imageUrl ? (
            <div className="space-y-4">
              <div className="relative group rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img src={message.imageUrl} alt="Generated" className="w-full transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <button className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] px-3 py-1 rounded-full hover:bg-white/20 transition-all">
                    Download High-Res
                  </button>
                </div>
              </div>
              <div className="text-[10px] font-mono text-white/40 italic flex items-center gap-2">
                <Eye size={10} />
                {message.content}
              </div>
            </div>
          ) : message.type === 'code' ? (
            <CodeSandbox 
              code={message.content.replace(/^(javascript|js)\s*/i, '').replace(/^```(\w+)?\n?/, '').replace(/\n?```$/, '')} 
              language="javascript" 
            />
          ) : (
            <div className="markdown-body">
              <Markdown
                components={{
                  code({ inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const language = match ? match[1] : '';
                    const codeContent = String(children).replace(/\n$/, '');
                    
                    if (!inline && (language === 'javascript' || language === 'js' || !language)) {
                      return <CodeSandbox code={codeContent} language={language} />;
                    }
                    
                    if (!inline && language === 'quantum') {
                      const type = codeContent.includes('torus') ? 'torus' : codeContent.includes('tda') ? 'tda' : 'sphere';
                      let data = undefined;
                      if (type === 'tda') {
                        data = { points: Array.from({ length: 50 }, () => [Math.random() * 200, Math.random() * 200]) };
                      }
                      return <TopologicalVisualizer type={type} data={data} />;
                    }
                    
                    return (
                      <code className={`${className} bg-white/10 px-1.5 py-0.5 rounded text-emerald-400`} {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {message.content}
              </Markdown>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
