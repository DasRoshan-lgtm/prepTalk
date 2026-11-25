import React from 'react';
import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export const LoadingState = ({ message = 'Loading data...' }) => (
  <div className="flex flex-col items-center justify-center p-12 text-stone-500">
    <Loader2 className="w-8 h-8 animate-spin text-orange-600 mb-2" />
    <p className="text-sm font-medium">{message}</p>
  </div>
);

export const ErrorState = ({ title = 'Something went wrong', message, onRetry }) => (
  <div className="flex flex-col items-center justify-center p-8 bg-rose-50 border border-rose-200 rounded-xl text-center my-4">
    <AlertCircle className="w-9 h-9 text-rose-600 mb-2" />
    <h3 className="font-semibold text-rose-900 text-sm">{title}</h3>
    {message && <p className="text-xs text-rose-700 mt-1 max-w-md">{message}</p>}
    {onRetry && (
      <button
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 text-white text-xs font-semibold rounded-lg hover:bg-black transition"
      >
        <RefreshCw className="w-3.5 h-3.5" /> Retry Request
      </button>
    )}
  </div>
);

export const EmptyState = ({ title = 'No data available', description, action }) => (
  <div className="flex flex-col items-center justify-center p-12 bg-white border border-stone-200/90 rounded-xl text-center my-4 shadow-card">
    <Inbox className="w-12 h-12 text-stone-300 mb-3" />
    <h3 className="font-semibold text-stone-800 text-base">{title}</h3>
    {description && <p className="text-sm text-stone-500 mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default { LoadingState, ErrorState, EmptyState };
