import React, { useState } from 'react';
import { Check, Copy, ChevronDown, Thermometer } from 'lucide-react';

const PALETTES = {
  orange: {
    bg: 'from-orange-400 to-rose-500',
    shadow: 'shadow-orange-200',
    softBg: 'bg-orange-50',
    text: 'text-orange-600',
    stroke: ['#fb923c', '#f43f5e'],
  },
  violet: {
    bg: 'from-violet-500 to-indigo-600',
    shadow: 'shadow-violet-200',
    softBg: 'bg-violet-50',
    text: 'text-violet-600',
    stroke: ['#8b5cf6', '#4f46e5'],
  },
  emerald: {
    bg: 'from-emerald-400 to-teal-500',
    shadow: 'shadow-emerald-200',
    softBg: 'bg-emerald-50',
    text: 'text-emerald-600',
    stroke: ['#34d399', '#14b8a6'],
  },
  sky: {
    bg: 'from-sky-400 to-blue-500',
    shadow: 'shadow-sky-200',
    softBg: 'bg-sky-50',
    text: 'text-sky-600',
    stroke: ['#38bdf8', '#3b82f6'],
  },
  amber: {
    bg: 'from-amber-400 to-orange-500',
    shadow: 'shadow-amber-200',
    softBg: 'bg-amber-50',
    text: 'text-amber-600',
    stroke: ['#fbbf24', '#f97316'],
  },
  rose: {
    bg: 'from-pink-500 to-rose-500',
    shadow: 'shadow-rose-200',
    softBg: 'bg-rose-50',
    text: 'text-rose-600',
    stroke: ['#ec4899', '#f43f5e'],
  },
};

export function IconBadge({ icon: Icon, color = 'violet', size = 'md' }) {
  const palette = PALETTES[color] || PALETTES.violet;
  const dims =
    size === 'lg'
      ? 'w-12 h-12 rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : 'w-11 h-11 rounded-2xl';
  const iconSize = size === 'lg' ? 23 : size === 'sm' ? 17 : 20;

  return (
    <div
      className={`${dims} bg-gradient-to-br ${palette.bg} ${palette.shadow} shadow-lg flex items-center justify-center text-white shrink-0 transition-transform duration-300 group-hover:scale-105`}
    >
      <Icon size={iconSize} strokeWidth={2.2} />
    </div>
  );
}

export function RingGauge({
  value = 0,
  color = 'violet',
  size = 76,
  strokeWidth = 7,
  label = '%',
  sublabel,
}) {
  const palette = PALETTES[color] || PALETTES.violet;
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const gradId = `ring-${color}-${size}`;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.stroke[0]} />
            <stop offset="100%" stopColor={palette.stroke[1]} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#eef2f7"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono-num text-[15px] font-bold text-slate-800 leading-none">
          {Math.round(clamped)}
          <span className="text-[10px] font-semibold text-slate-400 ml-0.5">{label}</span>
        </span>
        {sublabel && <span className="text-[9px] font-semibold text-slate-400 mt-0.5">{sublabel}</span>}
      </div>
    </div>
  );
}

export function Sparkline({ data = [], color = 'violet', height = 54, maxVal = 100 }) {
  const palette = PALETTES[color] || PALETTES.violet;
  const points = data.length >= 2 ? data : [0, 0];
  const width = 220;
  const pad = 4;
  const max = Math.max(maxVal, ...points, 10);

  const coords = points.map((v, i) => {
    const x = pad + (i / (points.length - 1)) * (width - pad * 2);
    const y = height - pad - (Math.max(0, v) / max) * (height - pad * 2);
    return [x, y];
  });

  const linePath = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${coords[coords.length - 1][0].toFixed(1)},${height} L${coords[0][0].toFixed(1)},${height} Z`;
  const gradId = `spark-${color}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible" style={{ height }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.stroke[0]} stopOpacity="0.28" />
          <stop offset="100%" stopColor={palette.stroke[1]} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={palette.stroke[0]}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.length > 0 && (
        <circle
          cx={coords[coords.length - 1][0]}
          cy={coords[coords.length - 1][1]}
          r="3.5"
          fill={palette.stroke[1]}
          stroke="#ffffff"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export function TempBadge({ temp, compact = false }) {
  if (temp === null || temp === undefined) {
    return (
      <span
        title="Temperature sensor not exposed by Windows without elevated driver access"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500"
      >
        <Thermometer size={12} />
        {compact ? 'N/A' : 'Temp N/A'}
      </span>
    );
  }

  let tone = 'bg-sky-50 text-sky-700 border-sky-200/70';
  let status = 'Cool';
  if (temp >= 78) {
    tone = 'bg-rose-50 text-rose-700 border-rose-200/70';
    status = 'Hot';
  } else if (temp >= 58) {
    tone = 'bg-amber-50 text-amber-700 border-amber-200/70';
    status = 'Warm';
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${tone}`}>
      <Thermometer size={12} />
      <span className="font-mono-num">{temp}°C</span>
      {!compact && <span className="opacity-75">· {status}</span>}
    </span>
  );
}

export function CopyPill({ text, label = 'Copy', className = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    if (!text) return;
    try {
      if (window.specspark?.copyText) {
        await window.specspark.copyText(text);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
        copied
          ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-200'
          : 'bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600'
      } ${className}`}
    >
      {copied ? <Check size={13} strokeWidth={2.6} /> : <Copy size={13} />}
      {copied ? 'Copied!' : label}
    </button>
  );
}

export function DetailRow({ label, value, mono = false }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-xs font-semibold text-slate-400">{label}</span>
      <span
        className={`text-xs font-semibold text-slate-700 text-right truncate max-w-[65%] ${
          mono ? 'font-mono-num' : ''
        }`}
        title={String(value ?? '')}
      >
        {value || '—'}
      </span>
    </div>
  );
}

export function ExpandableSection({ title = 'Technical Details', subtitle, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white/90 rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div>
          <div className="text-sm font-bold text-slate-700">{title}</div>
          {subtitle && <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>}
        </div>
        <div
          className={`w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 transition-transform duration-200 ${
            open ? 'rotate-180 bg-indigo-50 text-indigo-600' : ''
          }`}
        >
          <ChevronDown size={16} />
        </div>
      </button>
      {open && <div className="px-5 pb-4 pt-1 border-t border-slate-100 animate-view">{children}</div>}
    </div>
  );
}
