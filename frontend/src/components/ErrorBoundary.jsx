import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

const CHUNK_RELOAD_KEY = 'instarepo_chunk_reload_at';

const isChunkLoadError = (error) => {
  const msg = String(error?.message || error || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('ChunkLoadError') ||
    msg.includes('Loading chunk')
  );
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });

    // Recover automatically from stale Vite HMR / lazy chunk URLs after an app update
    if (isChunkLoadError(error) && typeof window !== 'undefined') {
      try {
        const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
        if (Date.now() - lastReload > 10000) {
          sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // Ignore storage access errors in restricted contexts
      }
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    const inDashboard = typeof window !== 'undefined' && window.location.pathname.startsWith('/dashboard');
    window.location.href = inDashboard ? '/dashboard' : '/';
  };

  render() {
    if (this.state.hasError) {
      const inDashboard = typeof window !== 'undefined' && window.location.pathname.startsWith('/dashboard');
      return (
        <div className="min-h-[500px] flex items-center justify-center p-6 bg-[#ffffff] dark:bg-[#0a0d14] text-[#0f1419] dark:text-[#e9edf3]">
          <div className="max-w-md w-full bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 rounded-2xl p-6 sm:p-8 text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-medium tracking-tight">Something went wrong</h2>
              <p className="text-sm text-[#525a69] dark:text-[#8891a1]">
                The section encountered an unexpected error while rendering. Your data is safe.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 rounded-lg bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 text-left font-mono text-xs text-rose-600 dark:text-rose-400 overflow-x-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="taste-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] font-medium text-sm cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="taste-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 text-[#0f1419] dark:text-[#e9edf3] font-medium text-sm cursor-pointer"
              >
                <Home className="w-4 h-4" />
                {inDashboard ? 'Go to Dashboard' : 'Go to Home'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

