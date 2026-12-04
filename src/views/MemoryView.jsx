import React from 'react';
import { MemoryStick, Zap } from 'lucide-react';
import { IconBadge, RingGauge, Sparkline, DetailRow } from '../components/Visuals';
import { formatBytes } from '../utils/format';

export default function MemoryView({ specs, live, history }) {
  const total = live?.memory?.total ?? specs.memory.total;
  const used = live?.memory?.used ?? specs.memory.used;
  const available = live?.memory?.available ?? specs.memory.available;
  const percent = live?.memory?.percent ?? Math.round((used / total) * 100);
  const sticks = specs.memory.sticks || [];

  return (
    <div className="space-y-5 animate-view">
      {/* Live Memory Summary Hero */}
      <div className="bg-white/95 rounded-3xl p-6 border border-slate-200/70 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <IconBadge icon={MemoryStick} color="emerald" size="lg" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">System Memory</span>
              <h1 className="text-xl font-extrabold text-slate-800 mt-0.5">
                {formatBytes(total, 0)} Installed RAM
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-semibold text-slate-500">
                <span>
                  In Use: <strong className="font-mono-num text-emerald-600">{formatBytes(used)}</strong>
                </span>
                <span>•</span>
                <span>
                  Available: <strong className="font-mono-num text-slate-700">{formatBytes(available)}</strong>
                </span>
                {sticks[0]?.clockSpeed > 0 && (
                  <>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono-num">
                      <Zap size={11} /> {sticks[0].clockSpeed} MHz {sticks[0].type}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <RingGauge value={percent} color="emerald" size={84} sublabel="USED" />
        </div>

        {/* Colorful Progress Bar */}
        <div className="mt-5">
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-700"
              style={{ width: `${Math.min(100, percent)}%` }}
            />
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-400">Live Memory Usage Trend</span>
            <span className="text-[11px] font-semibold text-slate-400">Last 60s</span>
          </div>
          <Sparkline data={history.memPercent} color="emerald" height={54} />
        </div>
      </div>

      {/* Physical RAM Sticks / Slots */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h2 className="text-sm font-extrabold text-slate-800">Installed Memory Modules</h2>
            <p className="text-xs text-slate-400">Physical DIMM / SO-DIMM slots detected on your motherboard</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            {sticks.length} Active Slot{sticks.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sticks.map((stick, i) => (
            <div
              key={stick.id || i}
              className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm hover:border-emerald-200 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white font-mono-num text-xs font-extrabold flex items-center justify-center shadow-sm shadow-emerald-200">
                    #{i + 1}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-800">
                      {formatBytes(stick.size, 0)} {stick.type}
                    </div>
                    <div className="text-xs font-semibold text-slate-400">{stick.bank}</div>
                  </div>
                </div>
                {stick.clockSpeed > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 font-mono-num text-xs font-bold">
                    {stick.clockSpeed} MHz
                  </span>
                )}
              </div>

              <DetailRow label="Manufacturer" value={stick.manufacturer} />
              <DetailRow label="Form Factor" value={stick.formFactor} />
              <DetailRow label="Part Number" value={stick.partNum || 'N/A'} mono />
              {stick.voltage && <DetailRow label="Voltage" value={`${stick.voltage} V`} mono />}
            </div>
          ))}

          {sticks.length === 0 && (
            <div className="col-span-full bg-white/90 rounded-3xl p-6 text-center border border-slate-200/70 text-xs font-semibold text-slate-500">
              Detailed physical slot info wasn't reported by Windows SMBIOS, but total memory ({formatBytes(total, 0)}) is active and healthy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
