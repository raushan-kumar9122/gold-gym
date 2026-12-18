import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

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
    let message = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(message) as { error?: string; path?: string };
      if (parsed?.error) {
        message = parsed.path ? `${parsed.error} (${parsed.path})` : parsed.error;
      }
    } catch {
      // keep raw error message
    }
    return { hasError: true, errorMessage: message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center bg-[#080808] p-6 text-white">
          <div className="w-full max-w-md rounded-[6px] border border-[#FFDE00]/40 bg-[#141414] p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFDE00]/15 text-[#FFDE00]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-lg font-extrabold uppercase text-white">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-[#B8B8B8]">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#080808] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
