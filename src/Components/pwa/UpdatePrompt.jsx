import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';

const UpdatePrompt = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.error('SW registration error:', error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-xs bg-slate-900 text-white rounded-xl shadow-xl p-3.5 flex items-start gap-3">
      <RefreshCw className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-xs font-semibold">New update available</p>
        <p className="text-[11px] text-slate-300 mt-0.5">
          Reload to get the latest features and fixes.
        </p>
        <div className="mt-2 flex items-center gap-2">
          <button
            onClick={() => updateServiceWorker(true)}
            className="px-2.5 py-1 text-xs font-semibold rounded-md bg-sky-500 hover:bg-sky-600 text-white"
          >
            Update Now
          </button>
          <button
            onClick={() => setNeedRefresh(false)}
            className="px-2 py-1 text-xs text-slate-300 hover:text-white"
          >
            Later
          </button>
        </div>
      </div>
      <button
        onClick={() => setNeedRefresh(false)}
        aria-label="Close update prompt"
        className="text-slate-400 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default UpdatePrompt;
