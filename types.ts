export interface GödelResult {
  statement: string;
  gödel_number: number;
  is_provable: boolean | null;
  is_true: boolean;
  paradox_type: string;
  consequence: string;
  proof_sketch: string;
}

export interface TMConfig {
  state: string;
  tape: Record<number, string>;
  head: number;
  steps: number;
}

export interface BettiNumbers {
  β0: number;
  β1: number;
  β2: number;
  χ: number;
}

export interface QuantumMetrics {
  entropy: number;
  purity: number;
  isValid: boolean;
}
