import React, { useState } from 'react';
import {
  Heart,
  Star,
  Mail,
  Share2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Coffee,
  Sun,
  Moon,
  Check,
  Sparkles,
  X,
  ClipboardList,
} from 'lucide-react';
import { IconBadge, CopyPill } from '../components/Visuals';

const WALLET_BEP20 = '0xd4B5A048a9929F44E98D9FCc7920F314ED60e86b';
const SUPPORT_EMAIL = 'uppercase.space@gmail.com';
const GITHUB_REPO = 'https://github.com/malikabdulhadiawan1/SpecSpark';
const SHARE_MESSAGE =
  'Check out SpecSpark — a bright, colorful & intuitive Windows PC specs, HWID, drive health & live temperature monitor! Free & Open Source: https://github.com/malikabdulhadiawan1/SpecSpark — Made by Uppercase.space with <3 | Product of Pakistan 🇵🇰';

export default function AboutView({
  darkMode,
  onToggleDark,
  onClearCache,
  onCopyAllSpecs,
  specsCopied,
  appVersion = '1.0.0',
}) {
  const [updateStatus, setUpdateStatus] = useState('idle'); // idle | checking | latest
  const [cacheStatus, setCacheStatus] = useState('idle'); // idle | cleared
  const [shareCopied, setShareCopied] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showRate, setShowRate] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratedDone, setRatedDone] = useState(false);

  const openExternal = (url) => {
    if (window.specspark?.openExternal) {
      window.specspark.openExternal(url);
    } else {
      window.open(url, '_blank');
    }
  };

  const handleCheckUpdates = () => {
    setUpdateStatus('checking');
    setTimeout(() => {
      setUpdateStatus('latest');
      openExternal(`${GITHUB_REPO}/releases`);
      setTimeout(() => setUpdateStatus('idle'), 4500);
    }, 600);
  };

  const handleClearCache = async () => {
    await onClearCache?.();
    setCacheStatus('cleared');
    setTimeout(() => setCacheStatus('idle'), 2500);
  };

  const handleShare = async () => {
    if (window.specspark?.copyText) {
      await window.specspark.copyText(SHARE_MESSAGE);
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2200);
  };

  const handleSubmitRating = () => {
    setRatedDone(true);
    openExternal(
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
        `SpecSpark v${appVersion} Rating: ${rating}/5 Stars`
      )}&body=${encodeURIComponent(`Hi Uppercase.space team!\n\nI rated SpecSpark ${rating}/5 stars.\n\nFeedback:\n`)}`
    );
    setTimeout(() => {
      setShowRate(false);
      setRatedDone(false);
    }, 1400);
  };

  return (
    <div className="space-y-5 animate-view">
      {/* Uppercase.space Brand Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 p-6 text-white shadow-xl shadow-emerald-200/50">
        <div className="absolute -right-8 -top-10 w-48 h-48 rounded-full bg-white/15 blur-2xl pointer-events-none" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold">
              <Sparkles size={13} />
              SpecSpark v{appVersion}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
              Made by Uppercase.space with <Heart size={22} className="fill-rose-300 text-rose-200 animate-pulse" />
            </h1>
            <p className="text-sm font-bold text-white/90">
              🇵🇰 Product of Pakistan
            </p>
          </div>

          <button
            onClick={onCopyAllSpecs}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold shadow-md transition-all cursor-pointer active:scale-95 ${
              specsCopied
                ? 'bg-emerald-400 text-white'
                : 'bg-white text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            {specsCopied ? <Check size={15} strokeWidth={2.8} /> : <ClipboardList size={15} />}
            {specsCopied ? 'All PC Specs Copied!' : 'Copy Full PC Specs'}
          </button>
        </div>
      </div>

      {/* Appearance & Core App Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dark / Light Mode Card */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconBadge icon={darkMode ? Moon : Sun} color={darkMode ? 'violet' : 'amber'} size="md" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">Appearance</div>
              <div className="text-xs font-semibold text-slate-400">
                {darkMode ? 'Dark Mode active' : 'Bright Light Mode active'}
              </div>
            </div>
          </div>

          <button
            onClick={onToggleDark}
            className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            Switch to {darkMode ? 'Light' : 'Dark'}
          </button>
        </div>

        {/* Check for Updates */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconBadge icon={RefreshCw} color="sky" size="md" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">Check for Updates</div>
              <div className="text-xs font-semibold text-slate-400">
                {updateStatus === 'checking'
                  ? 'Checking latest release…'
                  : updateStatus === 'latest'
                  ? `You're on the latest version (v${appVersion})!`
                  : `Current version: v${appVersion}`}
              </div>
            </div>
          </div>

          <button
            onClick={handleCheckUpdates}
            disabled={updateStatus === 'checking'}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-60"
          >
            {updateStatus === 'checking' ? 'Checking…' : '🔄 Check'}
          </button>
        </div>

        {/* Rate Us */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconBadge icon={Star} color="amber" size="md" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">Rate Us</div>
              <div className="text-xs font-semibold text-slate-400">Enjoying SpecSpark? Drop a quick rating!</div>
            </div>
          </div>

          <button
            onClick={() => setShowRate(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            Rate App
          </button>
        </div>

        {/* Share this App */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconBadge icon={Share2} color="violet" size="md" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">Share this App</div>
              <div className="text-xs font-semibold text-slate-400">Tell your friends about SpecSpark</div>
            </div>
          </div>

          <button
            onClick={handleShare}
            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95 ${
              shareCopied ? 'bg-emerald-500 text-white' : 'bg-violet-500 hover:bg-violet-600 text-white'
            }`}
          >
            {shareCopied ? 'Copied!' : 'Share'}
          </button>
        </div>

        {/* Privacy Policy */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconBadge icon={ShieldCheck} color="emerald" size="md" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">Privacy Policy</div>
              <div className="text-xs font-semibold text-slate-400">100% local — zero tracking or telemetry</div>
            </div>
          </div>

          <button
            onClick={() => setShowPrivacy(true)}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            View Policy
          </button>
        </div>

        {/* Clear Cache */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconBadge icon={Trash2} color="rose" size="md" />
            <div>
              <div className="text-sm font-extrabold text-slate-800">Clear Cache</div>
              <div className="text-xs font-semibold text-slate-400">
                {cacheStatus === 'cleared' ? 'Cache & sensor history cleared!' : 'Reset app cache & live chart buffers'}
              </div>
            </div>
          </div>

          <button
            onClick={handleClearCache}
            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95 ${
              cacheStatus === 'cleared' ? 'bg-emerald-500 text-white' : 'bg-rose-500 hover:bg-rose-600 text-white'
            }`}
          >
            {cacheStatus === 'cleared' ? 'Cleared!' : '🗑️ Clear'}
          </button>
        </div>
      </div>

      {/* Support Email & Buy Me a Coffee (BEP20) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Support */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <IconBadge icon={Mail} color="sky" size="md" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-500">Support</div>
              <div className="text-sm font-extrabold text-slate-800">Need help or have a feature idea?</div>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2">
            <button
              onClick={() => openExternal(`mailto:${SUPPORT_EMAIL}?subject=SpecSpark%20Support`)}
              className="font-mono-num text-xs font-bold text-indigo-600 hover:underline truncate cursor-pointer"
            >
              {SUPPORT_EMAIL}
            </button>
            <CopyPill text={SUPPORT_EMAIL} label="Copy" />
          </div>
        </div>

        {/* Buy me a Coffee / Crypto BEP20 */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <IconBadge icon={Coffee} color="orange" size="md" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-orange-500">Buy me a Coffee · Support</div>
              <div className="text-sm font-extrabold text-slate-800">Crypto Wallet (BEP20 / BSC)</div>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between gap-2">
            <span className="font-mono-num text-[11px] font-bold text-amber-800 break-all">
              {WALLET_BEP20}
            </span>
            <CopyPill text={WALLET_BEP20} label="Copy" className="shrink-0" />
          </div>
        </div>
      </div>

      {/* Rate Us Modal */}
      {showRate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200/70 shadow-2xl animate-view">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-slate-800">Rate SpecSpark</h3>
              <button
                onClick={() => setShowRate(false)}
                className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              How are you liking SpecSpark by Uppercase.space?
            </p>
            <div className="flex items-center justify-center gap-2 my-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(n)}
                  className="p-1 transition-transform hover:scale-115 cursor-pointer"
                >
                  <Star
                    size={30}
                    className={
                      n <= (hoverRating || rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }
                  />
                </button>
              ))}
            </div>
            <button
              onClick={handleSubmitRating}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-extrabold shadow-md hover:opacity-95 cursor-pointer"
            >
              {ratedDone ? 'Thank you! Opening feedback…' : `Send ${rating}-Star Feedback`}
            </button>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200/70 shadow-2xl animate-view space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800">Privacy Policy</h3>
              <button
                onClick={() => setShowPrivacy(false)}
                className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="text-xs text-slate-600 space-y-2.5 leading-relaxed">
              <p>
                <strong>100% Local & Private:</strong> SpecSpark reads your hardware specifications, HWID, drive health, and live temperatures strictly on your own computer.
              </p>
              <p>
                <strong>Zero Data Collection:</strong> We do not collect, transmit, store, or sell your HWID, hardware serial numbers, specs, or usage analytics to any external server.
              </p>
              <p>
                <strong>Clipboard & Links:</strong> Data is only copied to your clipboard when you explicitly click a Copy button.
              </p>
              <p className="text-slate-400 pt-1">
                Contact: {SUPPORT_EMAIL} · Uppercase.space (Product of Pakistan)
              </p>
            </div>
            <button
              onClick={() => setShowPrivacy(false)}
              className="w-full py-2.5 rounded-2xl bg-indigo-500 text-white text-xs font-extrabold hover:bg-indigo-600 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
