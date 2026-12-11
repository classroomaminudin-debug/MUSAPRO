import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readableMessage = error.message;
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readableMessage = `${parsed.error} (${parsed.operationType} · ${parsed.path ?? '-'})`;
      }
    } catch {
      // keep raw error message
    }
    return { hasError: true, message: readableMessage };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center px-6 py-12">
          <div className="max-w-lg w-full bg-white border border-stone-200 rounded-xl p-8">
            <div className="flex items-center gap-3 text-red-700 mb-4">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-xl font-semibold text-stone-900">
                Terjadi Kendala Akses Data
              </h2>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed mb-4">
              Mohon maaf, sistem mengalami kendala saat memproses permintaan Anda. Silakan muat ulang halaman atau masuk kembali menggunakan akun Google yang aktif.
            </p>
            {this.state.message && (
              <p className="text-xs font-mono-tabular text-stone-500 bg-stone-50 border border-stone-200 rounded-lg p-3 mb-6 break-words">
                {this.state.message}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#14532d] hover:bg-[#0f3f22] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
