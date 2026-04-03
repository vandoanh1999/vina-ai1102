import React, { useState, useEffect } from 'react';
import { Zap, LogIn } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { auth } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [hasKey, setHasKey] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
        const has = await (window as any).aistudio.hasSelectedApiKey();
        setHasKey(has);
      }
    };
    checkKey();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSelectKey = async () => {
    if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="min-h-screen bg-[#050505] text-emerald-400 flex flex-col items-center justify-center font-mono p-6 text-center">
        <Zap size={48} className="mb-6 animate-pulse" />
        <h1 className="text-4xl font-bold mb-4 tracking-widest uppercase">Yêu cầu khóa API</h1>
        <p className="max-w-md text-white/50 mb-8">
          Vui lòng chọn khóa API Google Cloud để sử dụng các tính năng AI.
        </p>
        <button 
          onClick={handleSelectKey}
          className="px-8 py-4 bg-emerald-500 text-black font-bold rounded-none hover:bg-emerald-400 transition-colors uppercase tracking-widest"
        >
          Chọn khóa API
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] text-emerald-400 flex flex-col items-center justify-center font-mono p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-8">
          <LogIn size={40} className="text-emerald-400" />
        </div>
        <h1 className="text-3xl font-bold mb-4 tracking-widest uppercase">Đăng nhập</h1>
        <p className="max-w-md text-white/50 mb-8">
          Vui lòng đăng nhập để lưu trữ dữ liệu và sử dụng các tính năng nâng cao.
        </p>
        <button 
          onClick={handleLogin}
          className="px-8 py-4 bg-emerald-500 text-black font-bold rounded-none hover:bg-emerald-400 transition-colors uppercase tracking-widest flex items-center gap-3"
        >
          <LogIn size={18} />
          Đăng nhập bằng Google
        </button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}
