import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

const ErrorFallback: React.FC<ErrorFallbackProps> = ({ error, resetErrorBoundary }) => {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-gray-800 rounded-lg border-gray-700 p-6 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
        <p className="text-gray-400 mb-4">
          An unexpected error occurred. Please try refreshing the page.
        </p>
        <details className="text-left mb-4">
          <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-400">
            Error details
          </summary>
          <pre className="text-xs text-red-400 mt-2 overflow-auto">
            {error.message}
          </pre>
        </details>
        <Button onClick={resetErrorBoundary} variant="default">
          Try again
        </Button>
      </div>
    </div>
  );
};

export default ErrorFallback;
