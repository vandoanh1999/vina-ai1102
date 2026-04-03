import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Eye, 
  Info, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Target, 
  ShieldCheck,
  BrainCircuit,
  Activity
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { OptimizationTask } from '../store/useOptStore';

interface ExplainableAIProps {
  task: OptimizationTask;
}

const Sparkline = ({ data }: { data: number[] }) => (
  <div className="h-6 w-16">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data.map((v, i) => ({ v, i }))}>
        <Line type="monotone" dataKey="v" stroke="#10b981" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export const ExplainableAI: React.FC<ExplainableAIProps> = ({ task }) => {
  const radarData = useMemo(() => {
    return task.explainabilityData.map(f => ({
      subject: f.name,
      A: Math.abs(f.value) * 100,
      fullMark: 100,
    }));
  }, [task.explainabilityData]);

  const barData = useMemo(() => {
    return [...task.explainabilityData].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  }, [task.explainabilityData]);

  return (
    <div className="grid grid-cols-12 gap-8 content-start h-full">
      {/* Left Column: Visual Insights */}
      <div className="col-span-12 lg:col-span-8 space-y-8">
        <div className="bg-white/[0.03] border border-white/5 p-8 rounded-[2.5rem] space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                <Eye size={16} className="text-emerald-500" />
                Phân tích Tác động Tính năng (SHAP)
              </h3>
              <span className="text-[10px] font-mono text-white/30 mt-1">Mức độ ảnh hưởng của các yếu tố đến quyết định tối ưu</span>
            </div>
            <div className="flex gap-2">
              <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-bold text-emerald-400 uppercase">Độ tin cậy: 98.4%</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 h-[350px]">
            {/* Radar Chart */}
            <div className="relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Tác động"
                    dataKey="A"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.2}
                  />
                </RadarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-24 h-24 rounded-full bg-emerald-500/5 blur-2xl" />
              </div>
            </div>

            {/* Bar Chart for Impact */}
            <div className="flex flex-col justify-center">
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={barData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9 }} 
                    width={100}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.impact === 'positive' ? '#10b981' : '#f43f5e'} fillOpacity={0.6} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex justify-between px-4 text-[8px] font-mono text-white/20 uppercase tracking-widest mt-4">
                <span>Tiêu cực</span>
                <span>Trung lập</span>
                <span>Tích cực</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Factor Breakdown */}
        <div className="grid grid-cols-2 gap-8">
          <div className="bg-white/[0.03] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <Target size={16} className="text-blue-400" />
              Cơ sở Quyết định (Rationale)
            </h3>
            <div className="space-y-4">
              {task.explainabilityData.filter(f => f.impact === 'positive').map((f, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                  <div className="p-2 rounded-lg bg-emerald-500/10">
                    <TrendingUp size={14} className="text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-bold text-white/90">{f.name}</div>
                      <Sparkline data={task.featureTrends.find(t => t.name === f.name)?.trend || []} />
                    </div>
                    <p className="text-[10px] text-white/40 mt-1 leading-relaxed">
                      Yếu tố này đang đóng góp tích cực vào hiệu suất tổng thể (+{(f.value * 100).toFixed(1)}%).
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-400" />
              Rủi ro & Điểm nghẽn
            </h3>
            <div className="space-y-4">
              {task.explainabilityData.filter(f => f.impact === 'negative').map((f, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-red-500/5 border border-red-500/10 rounded-2xl">
                  <div className="p-2 rounded-lg bg-red-500/10">
                    <TrendingDown size={14} className="text-red-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-bold text-white/90">{f.name}</div>
                      <Sparkline data={task.featureTrends.find(t => t.name === f.name)?.trend || []} />
                    </div>
                    <p className="text-[10px] text-white/40 mt-1 leading-relaxed">
                      Đang gây áp lực lên hệ thống. Cần tối ưu hóa để giảm thiểu tác động ({(f.value * 100).toFixed(1)}%).
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: AI Narrative & Context */}
      <div className="col-span-12 lg:col-span-4 space-y-8">
        <div className="bg-emerald-500 text-black p-8 rounded-[2.5rem] space-y-6 shadow-xl shadow-emerald-500/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <BrainCircuit size={120} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={16} />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Phân tích AI</span>
            </div>
            <h4 className="text-xl font-bold leading-tight mb-4">Kết quả Tối ưu hóa</h4>
            <p className="text-sm font-medium leading-relaxed opacity-80">
              Dựa trên phân tích SHAP, hệ thống đã xác định rằng việc ưu tiên <strong>{task.explainabilityData[0]?.name}</strong> là chìa khóa để đạt được mức tăng hiệu suất {task.efficiency}%. 
              Các rủi ro từ <strong>{task.explainabilityData.find(f => f.impact === 'negative')?.name}</strong> đang được kiểm soát thông qua các vòng lặp thích ứng.
            </p>
          </div>
        </div>

        {/* What-If Analysis (Counterfactuals) */}
        <div className="bg-white/[0.03] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <Info size={16} className="text-blue-400" />
            Phân tích "What-If" (Giả định)
          </h3>
          <div className="space-y-4">
            {task.counterfactuals.map((cf, i) => (
              <div key={i} className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                <p className="text-[10px] font-mono text-white/60 leading-relaxed italic">
                  "{cf}"
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-500" />
            Kiểm chứng Quyết định
          </h3>
          <div className="space-y-6">
            {[
              { label: 'Độ chính xác dự báo', value: '99.2%', color: 'bg-emerald-500' },
              { label: 'Tính ổn định hệ thống', value: '97.8%', color: 'bg-blue-500' },
              { label: 'Khả năng giải thích', value: '94.5%', color: 'bg-purple-500' },
            ].map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-white/40 uppercase">
                  <span>{item.label}</span>
                  <span className="text-white font-bold">{item.value}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full ${item.color}`}
                    initial={{ width: 0 }}
                    animate={{ width: item.value }}
                    transition={{ duration: 1, delay: i * 0.2 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 p-8 rounded-[2.5rem] space-y-6">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-emerald-500" />
            <h3 className="text-sm font-bold uppercase tracking-widest">Luồng Logic</h3>
          </div>
          <div className="relative pl-6 space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-white/10">
            {[
              "Thu thập dữ liệu thời gian thực từ các nút mạng.",
              "Phân tích trọng số SHAP cho từng biến số đầu vào.",
              "Xác định các yếu tố gây nhiễu và điểm nghẽn.",
              "Đề xuất cấu trúc nơ-ron tối ưu nhất.",
              "Triển khai và giám sát kết quả thích ứng."
            ].map((step, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-[23px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-4 border-black" />
                <p className="text-[10px] font-mono text-white/40 leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const AlertTriangle = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);
