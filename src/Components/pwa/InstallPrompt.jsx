import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

const DISMISS_KEY = 'nr_pwa_install_dismissed_at';
const DISMISS_DAYS = 7;

const isStandaloneMode = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

const isIosSafari = () => {
  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
  return isIos && isSafari;
};

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandaloneMode()) return;

    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (dismissedAt && Date.now() - dismissedAt < DISMISS_DAYS * 86400000) {
      return;
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (isIosSafari()) {
      setShowIosGuide(true);
      setVisible(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 flex items-start gap-3">
      <img
        src="/pwa/icon-192.png"
        alt="NR Fish Market"
        className="w-11 h-11 rounded-xl border border-slate-100 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900">Install NR Fish Market</p>
        {showIosGuide ? (
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Tap <Share className="inline w-3.5 h-3.5 text-sky-600 mx-0.5" /> Share, then{' '}
            <span className="font-semibold">Add to Home Screen</span> for quick access.
          </p>
        ) : (
          <p className="text-xs text-slate-500 mt-0.5">
            Fast access, standalone view &amp; instant order updates.
          </p>
        )}
        {!showIosGuide && deferredPrompt && (
          <button
            onClick={handleInstall}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            Install App
          </button>
        )}
      </div>
      <button
        onClick={handleDismiss}
        aria-label="Dismiss install prompt"
        className="text-slate-400 hover:text-slate-600 p-1"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default InstallPrompt;
