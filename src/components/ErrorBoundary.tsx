import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('RIZZUP ErrorBoundary caught:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        className="min-h-screen flex items-center justify-center p-5"
        style={{ backgroundColor: '#101114', color: '#f4f4f5' }}
      >
        <div
          className="w-full max-w-sm rounded-2xl border p-6 text-center space-y-4"
          style={{
            backgroundColor: '#1c1d22',
            borderColor: 'rgba(255,255,255,0.1)',
          }}
        >
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.14)', color: '#ef4444' }}
          >
            <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-semibold">something went wrong</h1>
            <p className="text-xs leading-relaxed" style={{ color: '#a1a1aa' }}>
              Your data is safe. Reload RIZZUP to get right back in.
            </p>
          </div>

          {this.state.errorMessage && (
            <pre
              className="max-h-24 overflow-auto rounded-lg p-2.5 text-left text-[11px]"
              style={{
                backgroundColor: '#141519',
                color: '#71717a',
                fontVariantCaps: 'normal',
              }}
            >
              {this.state.errorMessage}
            </pre>
          )}

          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: '#f97316' }}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            reload app
          </button>
        </div>
      </div>
    );
  }
}
