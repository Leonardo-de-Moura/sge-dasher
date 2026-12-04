import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Erro inesperado ao renderizar a página.',
    };
  }

  handleReset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 text-center shadow-sm space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EFC8C3] text-[#A62B26] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">Algo deu errado</h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {this.state.message}
            </p>
            <Button
              variant="primary"
              onClick={this.handleReset}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Tentar novamente
            </Button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
