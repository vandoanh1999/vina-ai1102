// --- Module I: Gödel ---
export class PrimeSieve {
  private p: number[] = [];
  private limit = 0;

  constructor(limit = 3000) {
    this.grow(limit);
  }

  private grow(limit: number) {
    if (limit <= this.limit) return;
    const sieve = new Uint8Array(limit + 1).fill(1);
    sieve[0] = sieve[1] = 0;
    for (let i = 2; i * i <= limit; i++) {
      if (sieve[i]) {
        for (let j = i * i; j <= limit; j += i) sieve[j] = 0;
      }
    }
    this.p = [];
    for (let i = 0; i <= limit; i++) {
      if (sieve[i]) this.p.push(i);
    }
    this.limit = limit;
  }

  prime(n: number): number {
    while (n >= this.p.length) this.grow(this.limit * 2);
    return this.p[n];
  }
}

export const sieve = new PrimeSieve();

export const SYMBOLS: Record<string, number> = {
  '0': 1, 's': 2, '+': 3, '*': 4, '=': 5, '¬': 6,
  '∧': 7, '∨': 8, '→': 9, '∀': 10, '∃': 11,
  '(': 12, ')': 13, 'x': 14, 'y': 15, 'z': 16,
  'P': 17, '<': 18, '>': 19, ',': 20, '⊥': 21,
  '↔': 22, '⊢': 23, '⌈': 24, '⌉': 25, '⊃': 26,
};

export function encodeSymbol(sym: string): number {
  return SYMBOLS[sym] || sym.charCodeAt(0);
}

export function encodeSequence(symbols: string[]): bigint {
  let result = BigInt(1);
  symbols.forEach((sym, i) => {
    const p = BigInt(sieve.prime(i));
    const exp = BigInt(encodeSymbol(sym));
    result *= p ** exp;
  });
  return result;
}

// --- Module II: Turing ---
export class TuringMachine {
  static BLANK = 'B';
  static ACCEPT = 'q_accept';
  static REJECT = 'q_reject';

  constructor(
    public states: Set<string>,
    public transitions: Record<string, [string, string, 'L' | 'R']>,
    public initial: string,
    public maxSteps = 5000
  ) {}

  *run(input: string) {
    const tape: Record<number, string> = {};
    input.split('').forEach((c, i) => { tape[i] = c; });
    let state = this.initial;
    let head = 0;

    for (let steps = 0; steps < this.maxSteps; steps++) {
      yield { state, tape: { ...tape }, head, steps };
      if (state === TuringMachine.ACCEPT || state === TuringMachine.REJECT) return;

      const sym = tape[head] || TuringMachine.BLANK;
      const key = `${state},${sym}`;
      const transition = this.transitions[key];

      if (!transition) {
        state = TuringMachine.REJECT;
        continue;
      }

      const [nextState, writeSym, direction] = transition;
      tape[head] = writeSym;
      state = nextState;
      head += direction === 'R' ? 1 : -1;
    }
  }
}

// --- Module III: Geometry ---
export function sphereProjection(theta: number, phi: number, R = 1) {
  const x = R * Math.sin(theta) * Math.cos(phi);
  const y = R * Math.sin(theta) * Math.sin(phi);
  const z = R * Math.cos(theta);
  return { x, y, z };
}

export function torusProjection(theta: number, phi: number, R = 2, r = 1) {
  const x = (R + r * Math.cos(theta)) * Math.cos(phi);
  const y = (R + r * Math.cos(theta)) * Math.sin(phi);
  const z = r * Math.sin(theta);
  return { x, y, z };
}

// --- Module IV: Information ---
export function klDivergence(mu1: number, s1: number, mu2: number, s2: number) {
  return Math.log(s2 / s1) + (s1 ** 2 + (mu1 - mu2) ** 2) / (2 * s2 ** 2) - 0.5;
}

// --- Module V: TDA ---
export function computeBetti0(points: [number, number][], eps: number) {
  const n = points.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const union = (i: number, j: number) => {
    const rootI = find(i);
    const rootJ = find(j);
    if (rootI !== rootJ) parent[rootI] = rootJ;
  };

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = Math.sqrt((points[i][0] - points[j][0]) ** 2 + (points[i][1] - points[j][1]) ** 2);
      if (d <= eps) union(i, j);
    }
  }

  let count = 0;
  for (let i = 0; i < n; i++) if (parent[i] === i) count++;
  return count;
}
