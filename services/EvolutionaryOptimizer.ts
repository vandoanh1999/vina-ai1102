import { 
  collection, 
  addDoc
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { GoogleGenAI } from "@google/genai";
import { handleFirestoreError, OperationType } from './firestoreUtils';

export interface AlgorithmVariant {
  id: string;
  name: string;
  code: string;
  metrics: {
    efficiency: number;
    memory: number;
    complexity: string;
    parallelism: number;
  };
  score: number;
  generation: number;
  parentIds: string[];
  lessons: string[];
  error?: string;
  analysis?: string;
}

export interface EvolutionState {
  generation: number;
  population: AlgorithmVariant[];
  bestVariant: AlgorithmVariant | null;
  logs: string[];
  phase: 'idle' | 'generating' | 'benchmarking' | 'debugging' | 'analyzing' | 'storing' | 'completed';
}

export class EvolutionaryOptimizer {
  private static instance: EvolutionaryOptimizer;
  private learningRate: number = 1.0;
  private successRate: number = 1.0;
  private generationCount: number = 0;

  private constructor() {}

  public static getInstance(): EvolutionaryOptimizer {
    if (!EvolutionaryOptimizer.instance) {
      EvolutionaryOptimizer.instance = new EvolutionaryOptimizer();
    }
    return EvolutionaryOptimizer.instance;
  }

  private async callAI(prompt: string, systemInstruction: string): Promise<string> {
    try {
      let apiKey = "";
      try {
        if (typeof process !== 'undefined' && process.env) {
          apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
        }
      } catch (e) {
        console.warn("Process environment not accessible in EvolutionaryOptimizer.");
      }

      const genAI = new GoogleGenAI({ apiKey });
      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
        }
      });
      
      if (!response.text) throw new Error("Empty response from Gemini");
      return response.text;
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      throw new Error(`AI Optimization failed: ${error.message}`);
    }
  }

  private async runInSandbox(code: string): Promise<any> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      const response = await fetch('/api/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return await response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') throw new Error('Yêu cầu tới Sandbox quá hạn (10s)');
      throw error;
    }
  }

  /**
   * Step 1: Generate variants (evolutionary population) using Gemini
   */
  public async generatePopulation(
    domain: string, 
    generation: number, 
    bestPrevious?: AlgorithmVariant,
    lessons?: string[]
  ): Promise<AlgorithmVariant[]> {
    this.generationCount = generation;
    // Adaptive logic: Decay learning rate over generations, but boost if success is high
    this.learningRate = Math.max(0.1, (1.0 / (1 + generation * 0.1)) * (0.5 + this.successRate * 0.5));

    const systemInstruction = `Bạn là một Siêu AI tối ưu hóa thuật toán (Lead Self-Improving AI Engineer). 
    Hãy tạo ra 3 biến thể thuật toán (variants) khác nhau cho lĩnh vực: ${domain}.
    Chỉ số Sáng tạo (Learning Rate): ${this.learningRate.toFixed(2)}.
    ${this.learningRate > 0.7 ? 'Hãy thử nghiệm các cấu trúc dữ liệu táo bạo và thuật toán đột phá.' : 'Hãy tập trung vào việc tinh chỉnh các phương pháp hiện có để đạt được sự ổn định tối đa.'}
    Yêu cầu:
    1. Mỗi biến thể phải có cách tiếp cận khác nhau.
    2. Trả về JSON chứa mảng các biến thể với: name, code (JavaScript), complexity_theory.
    3. Mã nguồn phải hoàn chỉnh, không có placeholder.`;

    const prompt = `Lĩnh vực: ${domain}.
    ${bestPrevious ? `Dựa trên biến thể tốt nhất trước đó: ${bestPrevious.name} (${bestPrevious.metrics.efficiency}% hiệu quả).` : ''}
    ${lessons && lessons.length > 0 ? `Áp dụng các bài học kinh nghiệm sau: ${lessons.join(', ')}` : ''}
    
    Trả về JSON theo cấu trúc: { "variants": [{ "name": "...", "code": "...", "complexity_theory": "..." }] }`;

    const text = await this.callAI(prompt, systemInstruction);
    // Extract JSON from Gemini's response (handling potential markdown)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const data = JSON.parse(jsonMatch ? jsonMatch[0] : text);

    return data.variants.map((v: any, i: number) => ({
      id: `gen${generation}-v${i}-${Date.now()}`,
      name: v.name,
      code: v.code,
      metrics: { efficiency: 0, memory: 0, complexity: v.complexity_theory, parallelism: 0 },
      score: 0,
      generation,
      parentIds: bestPrevious ? [bestPrevious.id] : [],
      lessons: []
    }));
  }

  /**
   * Step 2: Run test/benchmark (Server-side Sandbox)
   */
  public async benchmark(variant: AlgorithmVariant): Promise<AlgorithmVariant> {
    // Inject a simple performance timer into the code for basic latency measurement
    const wrappedCode = `
      const startTime = Date.now();
      try {
        ${variant.code}
        const endTime = Date.now();
        console.log('EXECUTION_TIME_MS:' + (endTime - startTime));
      } catch (e) {
        throw e;
      }
    `;

    const sandboxResult = await this.runInSandbox(wrappedCode);
    
    if (!sandboxResult.success) {
      return { ...variant, error: sandboxResult.error };
    }

    // Extract real latency from logs
    const timeLog = sandboxResult.logs.find((l: string) => l.includes('EXECUTION_TIME_MS:'));
    const realLatency = timeLog ? parseInt(timeLog.split(':')[1]) : 0;

    // Static analysis for complexity and parallelism
    const forLoops = (variant.code.match(/for\s*\(/g) || []).length;
    const whileLoops = (variant.code.match(/while\s*\(/g) || []).length;
    const arrayMethods = (variant.code.match(/\.(map|filter|reduce|forEach)\(/g) || []).length;
    
    // Complexity score: more loops/methods = higher complexity (lower efficiency score potentially)
    const complexityScore = (forLoops * 10) + (whileLoops * 15) + (arrayMethods * 5);
    const efficiency = Math.max(10, Math.min(99, 100 - (complexityScore / 2) - (realLatency / 10)));

    // Parallelism score
    const hasPromises = variant.code.includes('Promise') || variant.code.includes('async');
    const hasWorkers = variant.code.includes('Worker');
    const parallelism = hasWorkers ? 0.9 : (hasPromises ? 0.4 : 0.1);

    // Memory estimation (very rough based on variable declarations and array creations)
    const varCount = (variant.code.match(/(let|const|var)\s+/g) || []).length;
    const arrayCount = (variant.code.match(/\[\]|\bArray\b/g) || []).length;
    const memory = Math.min(100, (varCount * 2) + (arrayCount * 10) + (complexityScore / 5));

    const updatedVariant = {
      ...variant,
      metrics: {
        ...variant.metrics,
        efficiency: Number(efficiency.toFixed(2)),
        memory: Number(memory.toFixed(2)),
        parallelism
      },
      score: (efficiency * 0.6) + ((100 - memory) * 0.2) + (parallelism * 20)
    };

    // Store in Firestore
    if (auth.currentUser) {
      const path = 'variants';
      try {
        await addDoc(collection(db, path), {
          ...updatedVariant,
          timestamp: new Date().toISOString(),
          authorUid: auth.currentUser.uid
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, path);
      }
    }

    return updatedVariant;
  }

  /**
   * Updates the global success rate based on the current population's performance.
   */
  public updateSuccessRate(population: AlgorithmVariant[]): void {
    const successful = population.filter(v => !v.error).length;
    this.successRate = population.length > 0 ? successful / population.length : 1.0;
    console.log(`[EvolutionaryOptimizer] Generation Success Rate: ${(this.successRate * 100).toFixed(1)}%, Learning Rate: ${this.learningRate.toFixed(2)}`);
  }

  /**
   * Step 3: If error -> debug + fix (Gemini Reflection)
   */
  public async debugAndFix(variant: AlgorithmVariant, error: string): Promise<AlgorithmVariant> {
    const systemInstruction = `Bạn là một chuyên gia Debugging AI. Hãy sửa lỗi mã nguồn sau.
    Chỉ số Thận trọng (Learning Rate): ${this.learningRate.toFixed(2)}.
    ${this.learningRate < 0.4 ? 'Hãy thực hiện các thay đổi tối thiểu và an toàn nhất có thể.' : 'Hãy cân nhắc việc cấu trúc lại toàn bộ phần bị lỗi nếu cần thiết.'}`;
    const prompt = `Thuật toán "${variant.name}" gặp lỗi: ${error}.
    Mã nguồn:
    ${variant.code}
    
    Trả về JSON: { "fixed_code": "...", "explanation": "..." }`;

    const text = await this.callAI(prompt, systemInstruction);
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const data = JSON.parse(jsonMatch ? jsonMatch[0] : text);

    return {
      ...variant,
      code: data.fixed_code || variant.code,
      analysis: data.explanation,
      error: undefined
    };
  }

  /**
   * Step 4: Analyze & Propose (Gemini Analysis)
   */
  public async analyzeAndPropose(variant: AlgorithmVariant): Promise<string> {
    const systemInstruction = "Bạn là một nhà phân tích thuật toán cấp cao.";
    const prompt = `Phân tích thuật toán: ${variant.name}
    Mã: ${variant.code}
    
    Đưa ra 3 đề xuất cải tiến cụ thể.`;

    return await this.callAI(prompt, systemInstruction);
  }

  /**
   * Step 5: Extract Lessons (Gemini Summarization)
   */
  public async extractLessons(variants: AlgorithmVariant[]): Promise<string[]> {
    const best = [...variants].sort((a, b) => b.score - a.score)[0];
    const systemInstruction = "Bạn là một AI rút trích tri thức.";
    const prompt = `Dựa trên biến thể tốt nhất: ${best.name} (${best.metrics.efficiency}% hiệu quả).
    Hãy rút ra 2 bài học tối ưu hóa cốt lõi.
    Trả về JSON: { "lessons": ["...", "..."] }`;

    const text = await this.callAI(prompt, systemInstruction);
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const data = JSON.parse(jsonMatch ? jsonMatch[0] : text);
    return data.lessons;
  }
}
