import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Đã xảy ra lỗi không mong muốn.";
      
      try {
        const errorData = JSON.parse(this.state.error?.message || "");
        if (errorData.error) {
          errorMessage = `Lỗi Firestore: ${errorData.error} (${errorData.operationType} tại ${errorData.path})`;
        }
      } catch (e) {
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        this.props.fallback || (
          <div className="p-8 bg-red-500/10 border border-red-500/20 rounded-[2.5rem] text-center space-y-4 m-4">
            <h2 className="text-xl font-bold text-red-400">Hệ thống gặp sự cố</h2>
            <p className="text-sm text-white/60 max-w-md mx-auto">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-400 transition-all"
            >
              Tải lại trang
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
