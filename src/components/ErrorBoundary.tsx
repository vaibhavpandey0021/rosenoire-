import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ROSENOIRE ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#141110] flex items-center justify-center p-6">
          <div className="rn-panel-3d max-w-md w-full border border-[#D6CBBA] p-8 text-center space-y-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6E2B38]">
              ROSENOIRE · Paris
            </p>
            <h1 className="font-display text-3xl font-normal text-[#141110]">
              A moment of poise
            </h1>
            <p className="text-sm text-[#5C5449] leading-relaxed">
              Something interrupted this view. Please reload the page to restore your session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rn-btn-noir-3d px-6 py-3 text-[#F6F2EA] text-[11px] uppercase tracking-[0.18em] border border-[#9E7E4B]/40 cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
