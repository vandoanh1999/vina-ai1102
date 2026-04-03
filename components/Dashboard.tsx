import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  BarChart3, 
  Terminal, 
  ShieldCheck, 
  MessageSquare,
  LayoutDashboard,
  Maximize2,
  Bot,
  Search,
  FlaskConical,
  Settings,
  LogOut
} from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useOptStore } from '../store/useOptStore';
import { OptimizerEngine } from '../services/optimizerEngine';
import { AlgorithmDiscovery } from './AlgorithmDiscovery';
import { ChatModule } from './ChatModule';
import { QuantumParticles } from './QuantumParticles';

// Remove the mock data array
// const data = [ ... ];

export const Dashboard = () => {
  const { tasks, activeTaskId, isEngineRunning, logs, startEngine, stopEngine } = useOptStore();
  const activeTask = tasks.find(t => t.id === activeTaskId);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'chat' | 'profiler' | 'nas' | 'discovery' | 'guardian' | 'adaptation' | 'xai' | 'ghn'>('overview');

  // Use real feature trends for the chart if available, otherwise empty
  const chartData = useMemo(() => {
    if (!activeTask || !activeTask.featureTrends || activeTask.featureTrends.length === 0) return [];
    // Combine trends into a chart-friendly format
    const maxLen = Math.max(...activeTask.featureTrends.map(f => f.trend.length));
    return Array.from({ length: maxLen }).map((_, i) => {
      const entry: any = { time: `T-${maxLen - i}` };
      activeTask.featureTrends.forEach(f => {
        entry[f.name] = f.trend[i] || 0;
      });
      // Also include efficiency if it's tracked as a trend, or just use the first trend as a proxy
      entry.efficiency = activeTask.featureTrends[0]?.trend[i] ? (activeTask.featureTrends[0].trend[i] * 100) : 0;
      return entry;
    });
  }, [activeTask]);

  useEffect(() => {
    const engine = OptimizerEngine.getInstance();
    engine.start();
    return () => engine.stop();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#000000] text-white font-sans overflow-hidden relative">
      <QuantumParticles />
      
      {/* Top Toolbar */}
      <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-black/40 backdrop-blur-xl z-30">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#00FFAA] flex items-center justify-center text-black font-black text-xs shadow-[0_0_15px_rgba(0,255,170,0.5)]">
              VA
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tighter neon-mint">VINA-AI</span>
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">BY VANDOANH</span>
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Tổng quan' },
            { id: 'chat', icon: MessageSquare, label: 'Trò chuyện' },
            { id: 'profiler', icon: Search, label: 'Phân tích' },
            { id: 'discovery', icon: FlaskConical, label: 'AI Tối ưu', color: 'text-yellow-400' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-xl transition-all group relative ${activeTab === item.id ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}
            >
              <item.icon size={16} className={item.color || (activeTab === item.id ? 'text-[#00FFAA]' : '')} />
              <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button className="p-2 rounded-xl text-white/30 hover:text-white/60 transition-all">
            <Settings size={18} />
          </button>
          <button 
            onClick={() => signOut(auth)}
            className="p-2 rounded-xl text-white/30 hover:text-red-400 transition-all"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative z-10 pb-32">
        <div className="max-w-7xl mx-auto p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                {/* Hero Title */}
                <div className="text-center space-y-2">
                  <h1 className="text-5xl font-black tracking-tighter neon-pink uppercase italic">
                    VINA-AI Neural Optimization & Math
                  </h1>
                  <div className="flex items-center justify-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${isEngineRunning ? 'bg-[#00FFAA] animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.3em]">
                      {isEngineRunning ? 'Hệ thống lượng tử đang vận hành' : 'Hệ thống đã tạm dừng'}
                    </span>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Hiệu suất nơ-ron', value: `${activeTask?.efficiency || 0}%`, change: 'Real-time', icon: Bot, color: 'pink' },
                    { label: 'Độ trễ xử lý', value: `${activeTask?.latency || 0}ms`, change: 'Live', icon: Zap, color: 'mint' },
                    { label: 'Tiết kiệm tài nguyên', value: `${activeTask?.costReduction || 0}%`, change: 'Calculated', icon: BarChart3, color: 'mint' },
                    { label: 'Biến thể khám phá', value: activeTask?.variants || 0, change: 'Stable', icon: ShieldCheck, color: 'pink' },
                  ].map((stat, i) => (
                    <div key={i} className="glass p-6 rounded-[2rem] relative overflow-hidden group">
                      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color === 'mint' ? 'from-[#00FFAA]/10' : 'from-[#FF00FF]/10'} to-transparent blur-2xl -mr-16 -mt-16`} />
                      <div className="flex items-center justify-between mb-6">
                        <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${stat.color === 'mint' ? 'text-[#00FFAA]' : 'text-[#FF00FF]'}`}>
                          <stat.icon size={20} />
                        </div>
                        <span className={`text-[9px] font-mono uppercase tracking-widest ${stat.color === 'mint' ? 'text-[#00FFAA]/60' : 'text-[#FF00FF]/60'}`}>
                          {stat.change}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className={`text-3xl font-black tracking-tighter ${stat.color === 'mint' ? 'text-[#00FFAA]' : 'text-white'}`}>
                          {stat.value}
                        </div>
                        <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">{stat.label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Main Dashboard Layout */}
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-12 lg:col-span-8 space-y-8">
                    {/* Chart Section */}
                    <div className="glass p-8 rounded-[3rem] space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <h3 className="text-sm font-bold uppercase tracking-widest neon-mint">Phân tích quỹ đạo tối ưu</h3>
                          <span className="text-[10px] font-mono text-white/20">Dữ liệu luồng lượng tử thời gian thực</span>
                        </div>
                        <button 
                          onClick={isEngineRunning ? stopEngine : startEngine}
                          className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${isEngineRunning ? 'border-[#FF00FF] text-[#FF00FF] hover:bg-[#FF00FF]/10' : 'bg-[#00FFAA] text-black border-[#00FFAA]'}`}
                        >
                          {isEngineRunning ? 'Tạm dừng' : 'Kích hoạt'}
                        </button>
                      </div>
                      <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData}>
                            <defs>
                              <linearGradient id="colorMint" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00FFAA" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#00FFAA" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                            <XAxis dataKey="time" stroke="rgba(255,255,255,0.1)" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis stroke="rgba(255,255,255,0.1)" fontSize={10} tickLine={false} axisLine={false} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                              itemStyle={{ color: '#00FFAA' }}
                            />
                            <Area type="monotone" dataKey="efficiency" stroke="#00FFAA" strokeWidth={3} fillOpacity={1} fill="url(#colorMint)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-12 lg:col-span-4 space-y-8">
                    {/* System Logs */}
                    <div className="glass rounded-[3rem] flex flex-col h-[500px] overflow-hidden">
                      <div className="p-6 border-b border-white/5 flex items-center gap-3">
                        <Terminal size={18} className="text-[#00FFAA]" />
                        <h3 className="text-sm font-bold uppercase tracking-widest">Quantum Logs</h3>
                      </div>
                      <div className="flex-1 overflow-y-auto p-6 font-mono text-[10px] space-y-3 scrollbar-hide">
                        {logs.map((log, i) => (
                          <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-2">
                            <span className="text-white/10">[{new Date().toLocaleTimeString()}]</span>
                            <span className={log.includes('[SYSTEM]') ? 'text-[#FF00FF]/70' : 'text-[#00FFAA]/80'}>{log}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-[calc(100vh-12rem)]"
              >
                <ChatModule />
              </motion.div>
            )}

            {activeTab === 'discovery' && (
              <motion.div 
                key="discovery"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full"
              >
                <AlgorithmDiscovery />
              </motion.div>
            )}
            
            {/* Other tabs can be added here */}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Navigation */}
      <footer className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
        <div className="bg-black/60 backdrop-blur-2xl border border-white/10 px-8 py-4 rounded-[2.5rem] flex items-center gap-12 shadow-2xl">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-3 transition-all ${activeTab === 'chat' ? 'text-[#00FFAA]' : 'text-white/40 hover:text-white'}`}
          >
            <MessageSquare size={20} />
            <span className="text-xs font-medium uppercase tracking-widest">Trò chuyện</span>
          </button>
          
          <div className="w-px h-6 bg-white/10" />
          
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-3 transition-all ${activeTab === 'overview' ? 'text-[#00FFAA]' : 'text-white/40 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-xs font-medium uppercase tracking-widest">Tổng quan</span>
          </button>

          <div className="w-px h-6 bg-white/10" />

          <button 
            className="flex items-center gap-3 text-white/40 hover:text-white transition-all"
          >
            <Maximize2 size={20} />
            <span className="text-xs font-medium uppercase tracking-widest">Xem trước</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

