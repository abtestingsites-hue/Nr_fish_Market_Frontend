import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

const OfflineFallback = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
        <WifiOff className="w-8 h-8" />
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900">You&apos;re Offline</h1>
      <p className="text-sm text-slate-500 mt-2 max-w-md">
        Please check your internet connection to browse fresh seafood, place orders, or track deliveries.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
      >
        <RefreshCw className="w-4 h-4" />
        Try Again
      </button>
    </div>
  );
};

export default OfflineFallback;
