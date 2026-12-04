import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  LayoutGrid,
  Cpu,
  Monitor,
  MemoryStick,
  HardDrive,
  Activity,
  Sparkles,
  RefreshCw,
  Minus,
  Square,
  X,
  Sun,
  Moon,
  ClipboardList,
  Check,
  Heart,
  SlidersHorizontal,
} from 'lucide-react';
import OverviewView from './views/OverviewView';
import CpuBoardView from './views/CpuBoardView';
import GpuView from './views/GpuView';
import MemoryView from './views/MemoryView';
import StorageView from './views/StorageView';
import SensorsView from './views/SensorsView';
import AboutView from './views/AboutView';
import { formatFullSpecsReport } from './utils/format';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid, activeBg: 'from-indigo-500 to-violet-500' },
  { id: 'cpu', label: 'CPU & Board', icon: Cpu, activeBg: 'from-orange-400 to-rose-500' },
  { id: 'gpu', label: 'Graphics', icon: Monitor, activeBg: 'from-violet-500 to-indigo-600' },
  { id: 'memory', label: 'Memory', icon: MemoryStick, activeBg: 'from-emerald-400 to-teal-500' },
  { id: 'storage', label: 'Drives & Health', icon: HardDrive, activeBg: 'from-sky-400 to-blue-500' },
  { id: 'sensors', label: 'Live Sensors', icon: Activity, activeBg: 'from-pink-500 to-rose-500' },
  { id: 'about', label: 'About & Tools', icon: SlidersHorizontal, activeBg: 'from-teal-500 to-indigo-500' },
];

const MAX_HISTORY = 30;

function pushPoint(arr, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return arr;
  const next = [...arr, value];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [specs, setSpecs] = useState(null);
  const [live, setLive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [paused, setPaused] = useState(false);
  const [specsCopied, setSpecsCopied] = useState(false);
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('specspark-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [history, setHistory] = useState({
    cpuLoad: [],
    memPercent: [],
    cpuTemp: [],
    gpuTemp: [],
    gpuLoad: [],
  });

  const liveBusyRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('specspark-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    window.specspark?.getVersion?.().then((v) => {
      if (v) setAppVersion(v);
    });
  }, []);

  const loadSpecs = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      if (!window.specspark?.getSystemSpecs) {
        throw new Error('SpecSpark desktop bridge not detected. Please launch via Electron.');
      }

      const [specData, liveData] = await Promise.all([
        window.specspark.getSystemSpecs(),
        window.specspark.getLiveMetrics(),
      ]);

      setSpecs(specData);
      setLive(liveData);
      setHistory((prev) => ({
        cpuLoad: pushPoint(prev.cpuLoad, liveData?.cpu?.load),
        memPercent: pushPoint(prev.memPercent, liveData?.memory?.percent),
        cpuTemp: pushPoint(prev.cpuTemp, liveData?.cpu?.temp),
        gpuTemp: pushPoint(prev.gpuTemp, liveData?.gpu?.temp),
        gpuLoad: pushPoint(prev.gpuLoad, liveData?.gpu?.load),
      }));
    } catch (err) {
      setError(err?.message || 'Unable to read system hardware info.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSpecs(false);
  }, [loadSpecs]);

  // Live 2-second sensor polling
  useEffect(() => {
    if (loading || paused || !window.specspark?.getLiveMetrics) return;
    const timer = setInterval(async () => {
      if (liveBusyRef.current) return;
      liveBusyRef.current = true;
      try {
        const data = await window.specspark.getLiveMetrics();
        setLive(data);
        setHistory((prev) => ({
          cpuLoad: pushPoint(prev.cpuLoad, data?.cpu?.load),
          memPercent: pushPoint(prev.memPercent, data?.memory?.percent),
          cpuTemp: pushPoint(prev.cpuTemp, data?.cpu?.temp),
          gpuTemp: pushPoint(prev.gpuTemp, data?.gpu?.temp),
          gpuLoad: pushPoint(prev.gpuLoad, data?.gpu?.load),
        }));
      } catch {
        // ignore transient polling errors
      } finally {
        liveBusyRef.current = false;
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [loading, paused]);

  const handleCopyAllSpecs = async () => {
    if (!specs) return;
    const report = formatFullSpecsReport(specs, live);
    try {
      if (window.specspark?.copyText) {
        await window.specspark.copyText(report);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(report);
      }
      setSpecsCopied(true);
      setTimeout(() => setSpecsCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleClearCache = async () => {
    await window.specspark?.clearCache?.();
    setHistory({
      cpuLoad: [],
      memPercent: [],
      cpuTemp: [],
      gpuTemp: [],
      gpuLoad: [],
    });
  };

  const handleWindow = (action) => {
    window.specspark?.windowControl?.(action);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-ambient overflow-hidden">
      {/* Custom Frameless Titlebar */}
      <header className="app-drag h-12 px-4 flex items-center justify-between border-b border-slate-200/70 bg-white/75 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-md shadow-indigo-200">
            <Sparkles size={15} strokeWidth={2.4} />
          </div>
          <span className="text-sm font-extrabold tracking-tight text-slate-800">
            Spec<span className="text-indigo-500">Spark</span>
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold">
            by Uppercase.space
          </span>
        </div>

        <div className="app-no-drag flex items-center gap-1.5">
          {/* Copy All PC Specs Button */}
          <button
            onClick={handleCopyAllSpecs}
            disabled={!specs}
            title="Copy all PC specs in a clean formatted report"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-40 ${
              specsCopied
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-sm'
            }`}
          >
            {specsCopied ? <Check size={13} strokeWidth={2.8} /> : <ClipboardList size={13} />}
            <span className="hidden sm:inline">{specsCopied ? 'Specs Copied!' : 'Copy Specs'}</span>
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={() => setDarkMode((d) => !d)}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-amber-500 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
          </button>

          {/* Refresh */}
          <button
            onClick={() => loadSpecs(true)}
            disabled={loading || refreshing}
            title="Refresh hardware specs"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-indigo-500 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin text-indigo-500' : ''} />
            <span className="hidden md:inline">{refreshing ? 'Scanning…' : 'Refresh'}</span>
          </button>

          <div className="w-px h-4 bg-slate-200 mx-1" />

          <button
            onClick={() => handleWindow('minimize')}
            aria-label="Minimize"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <Minus size={15} />
          </button>
          <button
            onClick={() => handleWindow('maximize')}
            aria-label="Maximize"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <Square size={12} />
          </button>
          <button
            onClick={() => handleWindow('close')}
            aria-label="Close"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex min-h-0">
        {/* Vibrant Clean Sidebar */}
        <aside className="w-56 shrink-0 p-3.5 border-r border-slate-200/70 bg-white/60 backdrop-blur-md flex flex-col justify-between">
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `bg-gradient-to-r ${item.activeBg} text-white shadow-md shadow-indigo-200/60 scale-[1.01]`
                      : 'text-slate-600 hover:bg-white/90 hover:text-slate-900 hover:shadow-xs'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Icon size={15} strokeWidth={2.3} />
                  </div>
                  <span>{item.label}</span>
                  {item.id === 'sensors' && !paused && (
                    <span
                      className={`ml-auto w-2 h-2 rounded-full ${
                        isActive ? 'bg-white animate-pulse' : 'bg-emerald-400 animate-pulse'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Live Footer + Uppercase.space Brand Stamp */}
          <div className="space-y-2.5">
            <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/70 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span>Quick Pulse</span>
                <span className="text-emerald-500">● Live</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">CPU</span>
                <span className="font-mono-num font-extrabold text-orange-500">
                  {Math.round(live?.cpu?.load ?? 0)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">RAM</span>
                <span className="font-mono-num font-extrabold text-emerald-500">
                  {Math.round(live?.memory?.percent ?? 0)}%
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('about')}
              className="w-full text-center px-2 py-2 rounded-xl hover:bg-white/70 transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-bold text-slate-500 flex items-center justify-center gap-1">
                Made by <span className="text-indigo-500">Uppercase.space</span> with
                <Heart size={11} className="fill-rose-500 text-rose-500 inline" />
              </div>
              <div className="text-[10px] font-bold text-emerald-600 mt-0.5">
                🇵🇰 Product of Pakistan
              </div>
            </button>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto">
            {loading ? (
              <div className="h-[68vh] flex flex-col items-center justify-center text-center animate-view">
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white flex items-center justify-center shadow-xl shadow-indigo-200 animate-float mb-4">
                  <Sparkles size={30} />
                </div>
                <h2 className="text-lg font-extrabold text-slate-800">Scanning your PC…</h2>
                <p className="text-xs font-semibold text-slate-400 mt-1">
                  Reading CPU, GPU, memory, drive health, and HWID
                </p>
              </div>
            ) : error ? (
              <div className="bg-white rounded-3xl p-8 border border-rose-200 text-center max-w-md mx-auto mt-16 shadow-sm">
                <h2 className="text-base font-extrabold text-rose-600">Couldn't read hardware info</h2>
                <p className="text-xs text-slate-500 mt-1.5">{error}</p>
                <button
                  onClick={() => loadSpecs(false)}
                  className="mt-4 px-5 py-2 rounded-xl bg-indigo-500 text-white text-xs font-bold hover:bg-indigo-600 cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <OverviewView specs={specs} live={live} onNavigate={setActiveTab} />
                )}
                {activeTab === 'cpu' && <CpuBoardView specs={specs} live={live} history={history} />}
                {activeTab === 'gpu' && <GpuView specs={specs} live={live} />}
                {activeTab === 'memory' && <MemoryView specs={specs} live={live} history={history} />}
                {activeTab === 'storage' && <StorageView specs={specs} live={live} />}
                {activeTab === 'sensors' && (
                  <SensorsView
                    specs={specs}
                    live={live}
                    history={history}
                    paused={paused}
                    onTogglePause={() => setPaused((p) => !p)}
                  />
                )}
                {activeTab === 'about' && (
                  <AboutView
                    darkMode={darkMode}
                    onToggleDark={() => setDarkMode((d) => !d)}
                    onClearCache={handleClearCache}
                    onCopyAllSpecs={handleCopyAllSpecs}
                    specsCopied={specsCopied}
                    appVersion={appVersion}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
