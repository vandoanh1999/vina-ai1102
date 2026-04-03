import { create } from 'zustand';

export interface OptimizationTask {
  id: string;
  name: string;
  status: 'idle' | 'profiling' | 'optimizing' | 'deploying' | 'active';
  efficiency: number;
  latency: number;
  costReduction: number;
  lastUpdate: string;
  bottlenecks: string[];
  variants: number;
  reward: number;
  rewardComposition: {
    quality: number;
    cost: number;
  };
  explainabilityData: {
    name: string;
    value: number;
    impact: 'positive' | 'negative';
  }[];
  counterfactuals: string[];
  featureTrends: {
    name: string;
    trend: number[];
  }[];
}

interface OptState {
  tasks: OptimizationTask[];
  activeTaskId: string | null;
  isEngineRunning: boolean;
  logs: string[];
  
  addTask: (name: string) => void;
  startEngine: () => void;
  stopEngine: () => void;
  addLog: (log: string) => void;
  updateTask: (id: string, updates: Partial<OptimizationTask>) => void;
  setActiveTask: (id: string) => void;
}

export const useOptStore = create<OptState>((set) => ({
  tasks: [
    {
      id: 'fin-001',
      name: 'Tối ưu hóa Giao dịch Tần suất cao (HFT)',
      status: 'active',
      efficiency: 0,
      latency: 0,
      costReduction: 0,
      lastUpdate: new Date().toISOString(),
      bottlenecks: ['Độ trễ mạng', 'Trượt giá (Slippage)'],
      variants: 0,
      reward: 0,
      rewardComposition: { quality: 0, cost: 0 },
      explainabilityData: [
        { name: 'Biến động thị trường', value: 0, impact: 'positive' },
        { name: 'Độ trễ thực thi', value: 0, impact: 'negative' },
        { name: 'Khối lượng giao dịch', value: 0, impact: 'positive' },
        { name: 'Tâm lý thị trường', value: 0, impact: 'positive' },
        { name: 'Rủi ro hệ thống', value: 0, impact: 'negative' }
      ],
      counterfactuals: [],
      featureTrends: []
    },
    {
      id: 'med-002',
      name: 'Chẩn đoán Di truyền học (Genomics AI)',
      status: 'idle',
      efficiency: 94.1,
      latency: 1200,
      costReduction: 45.0,
      lastUpdate: new Date().toISOString(),
      bottlenecks: ['Dữ liệu nhiễu', 'Độ phức tạp tính toán'],
      variants: 0,
      reward: 0,
      rewardComposition: { quality: 0, cost: 0 },
      explainabilityData: [
        { name: 'Độ chính xác giải trình tự', value: 0.92, impact: 'positive' },
        { name: 'Nhiễu nền', value: -0.28, impact: 'negative' },
        { name: 'Tương quan gen', value: 0.75, impact: 'positive' }
      ],
      counterfactuals: [
        "Nếu độ nhiễu giảm 5%, độ chính xác chẩn đoán sẽ tăng 3.1%."
      ],
      featureTrends: [
        { name: 'Độ chính xác giải trình tự', trend: [0.85, 0.88, 0.92] }
      ]
    },
    {
      id: 'grn-003',
      name: 'Lưới điện Thông minh (Smart Grid)',
      status: 'idle',
      efficiency: 88.5,
      latency: 50,
      costReduction: 18.2,
      lastUpdate: new Date().toISOString(),
      bottlenecks: ['Quá tải cục bộ', 'Dự báo năng lượng tái tạo'],
      variants: 0,
      reward: 0,
      rewardComposition: { quality: 0, cost: 0 },
      explainabilityData: [
        { name: 'Nhu cầu phụ tải', value: 0.78, impact: 'positive' },
        { name: 'Sản lượng điện mặt trời', value: 0.62, impact: 'positive' },
        { name: 'Tổn thất truyền tải', value: -0.35, impact: 'negative' }
      ],
      counterfactuals: [
        "Nếu sản lượng điện mặt trời tăng 20%, chi phí vận hành sẽ giảm 12%."
      ],
      featureTrends: [
        { name: 'Nhu cầu phụ tải', trend: [0.7, 0.74, 0.78] }
      ]
    }
  ],
  activeTaskId: 'fin-001',
  isEngineRunning: true,
  logs: ['[HỆ THỐNG] OmniOpt AI đã khởi tạo.', '[FIN-001] Đang tối ưu hóa giao dịch HFT thời gian thực.'],

  addTask: (name) => set((state) => ({
    tasks: [...state.tasks, {
      id: `task-${Date.now()}`,
      name,
      status: 'idle',
      efficiency: 0,
      latency: 0,
      costReduction: 0,
      lastUpdate: new Date().toISOString(),
      bottlenecks: [],
      variants: 0,
      reward: 0,
      rewardComposition: { quality: 0, cost: 0 },
      explainabilityData: [
        { name: 'Mật độ giao thông', value: 0.5, impact: 'positive' },
        { name: 'Tiêu thụ nhiên liệu', value: -0.2, impact: 'negative' },
        { name: 'Khung giờ', value: 0.3, impact: 'positive' }
      ],
      counterfactuals: [],
      featureTrends: []
    }]
  })),

  startEngine: () => set({ isEngineRunning: true }),
  stopEngine: () => set({ isEngineRunning: false }),
  addLog: (log) => set((state) => ({ logs: [log, ...state.logs].slice(0, 50) })),
  updateTask: (id, updates) => set((state) => ({
    tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
  })),
  setActiveTask: (id) => set({ activeTaskId: id }),
}));
