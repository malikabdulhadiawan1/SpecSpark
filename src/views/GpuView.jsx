import React from 'react';
import { Monitor, Tv, Gauge, Layers } from 'lucide-react';
import { IconBadge, TempBadge, RingGauge, DetailRow } from '../components/Visuals';
import { cleanBrandName, formatVram } from '../utils/format';

export default function GpuView({ specs, live }) {
  const controllers = specs.graphics.controllers || [];
  const displays = specs.graphics.displays || [];

  return (
    <div className="space-y-5 animate-view">
      {/* Graphics Cards */}
      <div className="space-y-4">
        {controllers.map((gpu, idx) => {
          const isPrimaryLive = idx === 0 && live?.gpu;
          const temp = isPrimaryLive ? live.gpu.temp : gpu.temperatureGpu;
          const hotspot = isPrimaryLive ? live.gpu.hotspot : gpu.hotspotGpu;
          const load = isPrimaryLive ? live.gpu.load : gpu.utilizationGpu;
          const vramUsed = isPrimaryLive ? live.gpu.vramUsed : gpu.memoryUsed;
          const vramTotal = isPrimaryLive ? (live.gpu.vramTotal || gpu.vram) : gpu.vram;
          const fanSpeed = isPrimaryLive ? live.gpu.fanSpeed : gpu.fanSpeed;
          const fanRpm = isPrimaryLive ? live.gpu.fanRpm : gpu.fanRpm;
          const clockCore = isPrimaryLive ? (live.gpu.clockCore || gpu.clockCore) : gpu.clockCore;

          return (
            <div key={idx} className="bg-white/95 rounded-3xl p-6 border border-slate-200/70 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <IconBadge icon={Monitor} color={idx === 0 ? 'violet' : 'sky'} size="lg" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-violet-500">
                        {idx === 0 ? 'Primary Graphics' : `Secondary Graphics #${idx + 1}`}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 text-[11px] font-bold">
                        {gpu.vendor}
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-800 mt-0.5">
                      {cleanBrandName(gpu.model)}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                        <Layers size={12} />
                        {formatVram(vramTotal)} VRAM
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                        <Gauge size={12} />
                        {gpu.bus || 'PCIe'}
                      </span>
                      <TempBadge temp={temp} />
                      {hotspot !== null && hotspot !== undefined && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/70 font-mono-num">
                          Hotspot {hotspot}°C
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {load !== null && load !== undefined && (
                  <RingGauge value={load} color="violet" size={82} sublabel="LOAD" />
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                <div>
                  <DetailRow label="Driver Version" value={gpu.driverVersion} mono />
                  <DetailRow label="Bus Interface" value={gpu.bus || 'PCIe'} />
                  <DetailRow label="Memory Type" value={gpu.vramDynamic ? 'Dynamic / Shared' : 'Dedicated VRAM'} />
                </div>
                <div>
                  <DetailRow
                    label="VRAM Usage"
                    value={vramUsed !== null && vramTotal ? `${formatVram(vramUsed)} / ${formatVram(vramTotal)}` : formatVram(vramTotal)}
                    mono
                  />
                  <DetailRow
                    label="Fan Speed"
                    value={
                      fanRpm !== null && fanRpm !== undefined
                        ? `${fanRpm} RPM${fanSpeed != null ? ` (${fanSpeed}%)` : ''}`
                        : fanSpeed !== null && fanSpeed !== undefined
                        ? `${fanSpeed}%`
                        : 'Auto / N/A'
                    }
                    mono
                  />
                  <DetailRow label="Core Clock" value={clockCore ? `${clockCore} MHz` : 'Dynamic'} mono />
                </div>
              </div>
            </div>
          );
        })}

        {controllers.length === 0 && (
          <div className="bg-white/90 rounded-3xl p-8 text-center border border-slate-200/70">
            <p className="text-sm font-semibold text-slate-500">No graphics adapters detected.</p>
          </div>
        )}
      </div>

      {/* Connected Displays */}
      {displays.length > 0 && (
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <IconBadge icon={Tv} color="sky" size="sm" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">Connected Displays</h3>
              <p className="text-xs text-slate-400">Active monitors & refresh rates</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displays.map((d, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-sky-50/50 border border-slate-200/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800 truncate">{d.model || `Display ${i + 1}`}</span>
                    {d.main && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-bold">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="font-mono-num text-xs font-semibold text-slate-500 mt-1">
                    {d.resolutionX && d.resolutionY ? `${d.resolutionX} × ${d.resolutionY}` : 'Auto Resolution'}
                    {d.connection ? ` · ${d.connection}` : ''}
                  </div>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-white border border-sky-100 font-mono-num text-xs font-extrabold text-sky-600 shrink-0">
                  {d.refreshRate || 60} Hz
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
