import React, { useState } from 'react';
import { Terminal, RefreshCw, Play } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export const CodeSandbox = ({ code, language }: { code: string, language: string }) => {
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runCode = () => {
    setIsRunning(true);
    setOutput([]);
    setError(null);

    const logs: string[] = [];
    const originalLog = console.log;
    const originalError = console.error;
    
    console.log = (...args: any[]) => {
      logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
    };
    console.error = (...args: any[]) => {
      logs.push(`[ERR] ${args.map(a => String(a)).join(' ')}`);
    };

    try {
      const execute = new Function(code);
      const result = execute();
      if (result !== undefined) logs.push(`=> ${typeof result === 'object' ? JSON.stringify(result, null, 2) : result}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      setOutput(logs);
      setIsRunning(false);
    }
  };

  return (
    <div className="my-4 border border-white/10 rounded-xl overflow-hidden bg-black/40 shadow-xl">
      <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-emerald-400" />
          <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">{language || 'javascript'} sandbox</span>
        </div>
        <button 
          onClick={runCode}
          disabled={isRunning}
          className="flex items-center gap-2 px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all disabled:opacity-50"
        >
          {isRunning ? <RefreshCw size={10} className="animate-spin" /> : <Play size={10} />}
          Execute
        </button>
      </div>
      
      <div className="relative">
        <SyntaxHighlighter 
          language={language || 'javascript'} 
          style={vscDarkPlus}
          customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontSize: '0.75rem' }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
      
      {(output.length > 0 || error) && (
        <div className="p-4 font-mono text-[10px] space-y-1 bg-black/80 border-t border-white/10 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-500/20">
          <div className="text-white/20 mb-2 uppercase tracking-tighter">-- Output Console --</div>
          {output.map((log, i) => (
            <div key={i} className="text-emerald-400/80 flex gap-2 whitespace-pre-wrap">
              <span className="opacity-30 select-none">[{i}]</span> {log}
            </div>
          ))}
          {error && (
            <div className="text-red-400/90 flex gap-2 whitespace-pre-wrap">
              <span className="opacity-30 select-none">[!]</span> ERROR: {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
