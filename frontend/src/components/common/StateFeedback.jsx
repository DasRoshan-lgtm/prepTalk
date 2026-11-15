import React from 'react';
import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export const LoadingState = ({ message = 'Loading data...' }) => (
  <div className="flex flex-col items-center justify-center p-12 text-slate-500">
    <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
    <p className="text-sm font-medium">{message}</p>
  </div>
);

export const ErrorState = ({ title = 'Something went wrong', message, onRetry }) => (
  <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-200 rounded-2xl text-center my-4">
    <AlertCircle className="w-10 h-10 text-red-600 mb-2" />
    <h3 className="font-semibold text-red-800 text-sm">{title}</h3>
    {message && <p className="text-xs text-red-600 mt-1 max-w-md">{message}</p>}
    {onRetry && (
      <button
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition"
      >
        <RefreshCw className="w-3.5 h-3.5" /> Retry Request
      </button>
    )}
  </div>
);

export const EmptyState = ({ title = 'No data available', description, action }) => (
  <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-200 rounded-2xl text-center my-4">
    <Inbox className="w-12 h-12 text-slate-300 mb-3" />
    <h3 className="font-semibold text-slate-700 text-base">{title}</h3>
    {description && <p className="text-sm text-slate-500 mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default { LoadingState, ErrorState, EmptyState };
