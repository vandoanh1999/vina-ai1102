import { create } from 'zustand';
import { aiService } from '../services/aiService';

interface Message {
  role: 'user' | 'ai';
  content: string;
  type: 'text' | 'image' | 'code';
  imageUrl?: string;
  thoughtProcess?: string;
}

interface ChatState {
  messages: Message[];
  input: string;
  isTyping: boolean;
  mode: 'text' | 'image';
  imageSize: '1K' | '2K' | '4K';
  thoughts: string[];
  activeThought: string;
  
  setInput: (input: string) => void;
  setMode: (mode: 'text' | 'image') => void;
  setImageSize: (size: '1K' | '2K' | '4K') => void;
  addThought: (thought: string) => void;
  sendMessage: () => Promise<void>;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  input: '',
  isTyping: false,
  mode: 'text',
  imageSize: '1K',
  thoughts: ["SYSTEM_INITIALIZED", "NEURAL_LINK_READY"],
  activeThought: '',

  setInput: (input) => set({ input }),
  setMode: (mode) => set({ mode }),
  setImageSize: (imageSize) => set({ imageSize }),
  addThought: (thought) => set((state) => ({ 
    thoughts: [...state.thoughts.slice(-10), thought],
    activeThought: thought 
  })),
  clearMessages: () => set({ messages: [] }),

  sendMessage: async () => {
    const { input, mode, imageSize, addThought } = get();
    if (!input.trim()) return;

    const userMsg = input;
    const isCode = userMsg.startsWith('javascript') || userMsg.startsWith('js') || userMsg.startsWith('```');
    const msgType = isCode ? 'code' : 'text';

    set({ input: '', isTyping: true });
    set((state) => ({ 
      messages: [...state.messages, { role: 'user', content: userMsg, type: msgType }] 
    }));

    try {
      if (mode === 'image') {
        addThought(`Synthesizing visual: "${userMsg.substring(0, 20)}..."`);
        const imageUrl = await aiService.generateImage(userMsg, imageSize);
        set((state) => ({
          messages: [...state.messages, { 
            role: 'ai', 
            content: `Visual synthesized for: ${userMsg}`, 
            type: 'image', 
            imageUrl 
          }]
        }));
        addThought(`Synthesis complete.`);
      } else {
        addThought(`Processing neural query: "${userMsg.substring(0, 20)}..."`);
        const { content, thoughtProcess } = await aiService.sendMessage(userMsg);
        set((state) => ({
          messages: [...state.messages, { 
            role: 'ai', 
            content, 
            type: 'text', 
            thoughtProcess 
          }]
        }));
        addThought(`Response synthesized.`);
      }
    } catch (error: any) {
      console.error("Chat Error:", error);
      set((state) => ({
        messages: [...state.messages, { 
          role: 'ai', 
          content: `Error: ${error.message || 'Connection lost.'}`, 
          type: 'text' 
        }]
      }));
    } finally {
      set({ isTyping: false });
    }
  },
}));
