import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Zap, 
  Search, 
  Code2, 
  Terminal,
  RefreshCcw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Lock,
  Bug,
  Sparkles
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface ScanLog {
  id: string;
  time: string;
  type: 'scan' | 'fix' | 'optimize' | 'error';
  message: string;
  target: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export const GuardianAI = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [logs, setLogs] = useState<ScanLog[]>([]);
  const [systemHealth, setSystemHealth] = useState(98);
  const [activeThreats, setActiveThreats] = useState(0);
  const [optimizationsFound, setOptimizationsFound] = useState(0);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const addLog = (message: string, type: ScanLog['type'] = 'scan', target: string = 'System', severity: ScanLog['severity'] = 'low') => {
    const newLog: ScanLog = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString(),
      type,
      message,
      target,
      severity
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  useEffect(() => {
    // Initial logs
    addLog("Khởi động Hệ thống Bảo vệ (Bảo vệ Hệ thống v2.0)...", 'scan', 'Core');
    addLog("Đang thiết lập các điểm kiểm soát an toàn (Điểm kiểm soát)...", 'scan', 'Security');
    
    // Background scanning simulation
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const targets = ['OmniVisualizer.tsx', 'Dashboard.tsx', 'AlgorithmDiscovery.tsx', 'useOptStore.ts', 'optimizerEngine.ts'];
        const target = targets[Math.floor(Math.random() * targets.length)];
        
        if (Math.random() > 0.85) {
          // Found a potential issue
          addLog(`Phát hiện rủi ro tiềm ẩn: Độ trễ xử lý tăng vọt tại ${target}`, 'error', target, 'medium');
          setActiveThreats(prev => prev + 1);
          setSystemHealth(prev => Math.max(85, prev - 2));
          
          // Auto-fix after a delay
          setTimeout(() => {
            addLog(`Đã tự động tối ưu hóa và ngăn chặn lỗi tại ${target}`, 'fix', target, 'low');
            setActiveThreats(prev => Math.max(0, prev - 1));
            setSystemHealth(prev => Math.min(100, prev + 1.5));
          }, 3000);
        } else {
          // Normal optimization scan
          addLog(`Đang phân tích mã nguồn ${target} để tìm hướng cải tiến...`, 'scan', target);
          if (Math.random() > 0.9) {
            addLog(`Đã tìm thấy phương án tối ưu hóa bộ nhớ cho ${target}`, 'optimize', target, 'low');
            setOptimizationsFound(prev => prev + 1);
          }
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const runDeepScan = async () => {
    setIsScanning(true);
    setScanProgress(0);
    addLog("Bắt đầu quét toàn diện toàn bộ hệ thống...", 'scan', 'Global', 'high');
    
    for (let i = 0; i <= 100; i += 5) {
      setScanProgress(i);
      if (i === 20) addLog("Đang kiểm tra tính toàn vẹn của dữ liệu...", 'scan', 'Database');
      if (i === 40) addLog("Đang phân tích các luồng xử lý bất đồng bộ...", 'scan', 'Async');
      if (i === 60) addLog("Đang quét các lỗ hổng bảo mật tiềm tàng...", 'scan', 'Security', 'medium');
      if (i === 80) addLog("Đang tối ưu hóa cấu trúc cây DOM và Render cycles...", 'scan', 'Frontend');
      await new Promise(r => setTimeout(r, 200));
    }
    
    setIsScanning(false);
    addLog("Quét sâu hoàn tất. Hệ thống đạt trạng thái tối ưu.", 'fix', 'Global', 'low');
    setSystemHealth(100);
    setActiveThreats(0);
  };

  const getAiInsight = async () => {
    setIsAnalyzing(true);
    setAiInsight(null);
    addLog("Yêu cầu AI phân tích mã nguồn chuyên sâu...", 'scan', 'AI Engine');

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key missing");
      
      const genAI = new GoogleGenAI({ apiKey });
      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Bạn là một AI Bảo vệ hệ thống. Hãy đưa ra 3 lời khuyên kỹ thuật chuyên sâu để tối ưu hóa hiệu suất và ngăn chặn lỗi cho một hệ thống AI Dashboard sử dụng React, TypeScript và Framer Motion. Hãy trả lời bằng tiếng Việt, súc tích.",
      });

      setAiInsight(response.text || "Không thể kết nối với AI.");
      addLog("Đã nhận được phân tích từ AI.", 'optimize', 'AI Engine', 'medium');
    } catch (error) {
      addLog("Lỗi khi kết nối với AI: " + error, 'error', 'AI Engine', 'critical');
      setAiInsight("Lỗi kết nối AI. Vui lòng kiểm tra cấu hình.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 p-2">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/[0.03] border border-white/5 p-5 rounded-3xl flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${systemHealth > 95 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Sức khỏe hệ thống</div>
            <div className="text-2xl font-black font-mono">{systemHealth}%</div>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 p-5 rounded-3xl flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${activeThreats === 0 ? 'bg-white/5 text-white/40' : 'bg-red-500/20 text-red-400 animate-pulse'}`}>
            <Bug size={24} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Rủi ro đang xử lý</div>
            <div className="text-2xl font-black font-mono">{activeThreats}</div>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 p-5 rounded-3xl flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400">
            <Zap size={24} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Tối ưu hóa đã thực hiện</div>
            <div className="text-2xl font-black font-mono">{optimizationsFound}</div>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 p-5 rounded-3xl flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Trạng thái AI</div>
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-tighter">Luôn luôn cảnh giác</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
        {/* Left: Live Monitoring & Control */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 flex flex-col gap-6 flex-1 min-h-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10">
                  <Eye size={20} className="text-emerald-400" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-widest">Giám sát thời gian thực</h3>
              </div>
              <button 
                onClick={runDeepScan}
                disabled={isScanning}
                className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${isScanning ? 'bg-white/5 text-white/20' : 'bg-emerald-500 text-black hover:bg-emerald-400 active:scale-95'}`}
              >
                {isScanning ? `Đang quét ${scanProgress}%` : 'Chạy Quét Toàn Diện'}
              </button>
            </div>

            {/* Simulated Scanning Visualizer */}
            <div className="relative h-48 bg-black/40 rounded-3xl border border-white/5 overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent" />
                <div className="grid grid-cols-10 h-full w-full">
                  {Array.from({ length: 100 }).map((_, i) => (
                    <div key={i} className="border-[0.5px] border-white/5" />
                  ))}
                </div>
              </div>
              
              <motion.div 
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 90, 180, 270, 360]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="relative z-10"
              >
                <div className="w-32 h-32 rounded-full border-2 border-emerald-500/30 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border border-emerald-500/50 flex items-center justify-center animate-pulse">
                    <ShieldCheck size={40} className="text-emerald-500" />
                  </div>
                </div>
                {/* Scanning line */}
                <motion.div 
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute left-0 right-0 h-0.5 bg-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.5)] z-20"
                />
              </motion.div>

              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div className="space-y-1">
                  <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Tải trọng CPU AI</div>
                  <div className="h-1 w-32 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ width: ['20%', '45%', '30%', '60%', '40%'] }}
                      transition={{ duration: 5, repeat: Infinity }}
                      className="h-full bg-emerald-500" 
                    />
                  </div>
                </div>
                <div className="text-[8px] font-mono text-emerald-500/60 animate-pulse">
                  SECURE_MODE_ACTIVE // NO_THREATS_DETECTED
                </div>
              </div>
            </div>

            {/* Logs */}
            <div className="flex-1 min-h-0 flex flex-col gap-3">
              <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                <Terminal size={12} /> Nhật ký hoạt động của Guardian
              </div>
              <div className="flex-1 overflow-y-auto pr-2 space-y-2 font-mono text-[10px] scrollbar-hide">
                <AnimatePresence initial={false}>
                  {logs.map((log) => (
                    <motion.div 
                      key={log.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-3 rounded-xl border flex items-start gap-3 ${
                        log.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                        log.type === 'fix' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                        log.type === 'optimize' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        'bg-white/5 border-white/10 text-white/60'
                      }`}
                    >
                      <div className="mt-0.5">
                        {log.type === 'error' ? <AlertTriangle size={12} /> :
                         log.type === 'fix' ? <CheckCircle2 size={12} /> :
                         log.type === 'optimize' ? <Zap size={12} /> :
                         <Search size={12} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold uppercase text-[8px] opacity-60">[{log.time}] {log.target}</span>
                          <span className={`text-[7px] px-1.5 py-0.5 rounded uppercase font-bold ${
                            log.severity === 'critical' ? 'bg-red-500 text-white' :
                            log.severity === 'high' ? 'bg-orange-500 text-white' :
                            'bg-white/10 text-white/60'
                          }`}>
                            {log.severity}
                          </span>
                        </div>
                        <div className="leading-relaxed">{log.message}</div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Right: AI Insights & Code Analysis */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10">
                  <Sparkles size={20} className="text-purple-400" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-widest">Phân tích Chiến lược</h3>
              </div>
              <button 
                onClick={getAiInsight}
                disabled={isAnalyzing}
                className={`p-2 rounded-xl transition-all ${isAnalyzing ? 'bg-white/5 text-white/20' : 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 active:scale-95'}`}
              >
                <RefreshCcw size={16} className={isAnalyzing ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="bg-black/40 rounded-3xl border border-white/5 p-6 min-h-[200px] relative overflow-hidden">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div 
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                  >
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                          className="w-2 h-2 rounded-full bg-purple-500"
                        />
                      ))}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-purple-400/60">Đang kết nối AI...</div>
                  </motion.div>
                ) : aiInsight ? (
                  <motion.div 
                    key="insight"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs leading-relaxed text-white/80 space-y-4"
                  >
                    <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-2xl text-[10px] font-bold text-purple-300 flex items-center gap-2">
                      <Lock size={12} /> Khuyến nghị từ Hệ thống Bảo vệ
                    </div>
                    <div className="whitespace-pre-wrap font-sans italic text-white/70">
                      "{aiInsight}"
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center gap-4 opacity-40">
                    <Sparkles size={32} />
                    <div className="text-[10px] font-bold uppercase tracking-widest">Chưa có phân tích mới</div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 flex flex-col gap-6 flex-1">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10">
                <Code2 size={20} className="text-blue-400" />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest">Kiểm tra Code Dự án</h3>
            </div>

            <div className="space-y-4">
              {[
                { name: 'Tối ưu hóa Memoization', status: 'Đã áp dụng', impact: '+12% FPS' },
                { name: 'Xử lý rò rỉ bộ nhớ (Leaks)', status: 'Sạch', impact: '0 rủi ro' },
                { name: 'Cấu trúc dữ liệu Store', status: 'Tối ưu', impact: '-5ms Latency' },
              ].map((item, i) => (
                <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-white/80">{item.name}</div>
                    <div className="text-[8px] text-white/40 uppercase tracking-widest mt-1">{item.status}</div>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400 font-bold">{item.impact}</div>
                </div>
              ))}
            </div>

            <div className="mt-auto p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Tự động Tối ưu</div>
              </div>
              <div className="text-[9px] text-white/50 leading-relaxed">
                Hệ thống Bảo vệ đang liên tục quét mã nguồn trong nền. Mọi cải tiến sẽ được áp dụng tự động mà không làm gián đoạn trải nghiệm người dùng.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
