import React from 'react';
import { Activity, Cpu, MemoryStick, Thermometer, HardDrive, Monitor, Pause, Play, Fan, CircuitBoard, ShieldAlert } from 'lucide-react';
import { IconBadge, Sparkline, TempBadge } from '../components/Visuals';

function MinNowMax({ values, unit = '%' }) {
  const valid = (values || []).filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) {
    return <span className="text-xs font-semibold text-slate-400">Waiting for readings…</span>;
  }
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const now = valid[valid.length - 1];
  return (
    <div className="flex items-center gap-2 text-[11px] font-bold font-mono-num">
      <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700">Min {Math.round(min)}{unit}</span>
      <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800">Now {Math.round(now)}{unit}</span>
      <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700">Max {Math.round(max)}{unit}</span>
    </div>
  );
}

export default function SensorsView({ specs, live, history, paused, onTogglePause }) {
  const cpuLoad = live?.cpu?.load ?? 0;
  const cpuTemp = live?.cpu?.temp ?? null;
  const memPercent = live?.memory?.percent ?? 0;
  const gpuTemp = live?.gpu?.temp ?? null;
  const gpuHotspot = live?.gpu?.hotspot ?? null;
  const gpuLoad = live?.gpu?.load ?? null;
  const moboTemps = live?.motherboard?.temps || [];
  const moboFans = live?.motherboard?.fans || [];
  const ramTemps = live?.memory?.temps || [];
  const liveStorage = live?.storageTemps || [];
  const isAdmin = live?.isAdmin;

  return (
    <div className="space-y-5 animate-view">
      {/* Live Control Header */}
      <div className="bg-white/95 rounded-3xl px-5 py-4 border border-slate-200/70 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <IconBadge icon={Activity} color="rose" size="md" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-800">Live Sensors</h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  paused ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${paused ? 'bg-slate-400' : 'bg-emerald-500 animate-pulse'}`} />
                {paused ? 'Paused' : 'Live · 2s'}
              </span>
            </div>
            <p className="text-xs text-slate-400">Tracks Min / Current / Max values while you work or game</p>
          </div>
        </div>

        <button
          onClick={onTogglePause}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
            paused
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200 hover:bg-emerald-600'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
          {paused ? 'Resume Live' : 'Pause'}
        </button>
      </div>

      {isAdmin === false && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200/80 px-4 py-3 flex items-center gap-3 text-xs text-amber-800">
          <ShieldAlert size={18} className="text-amber-500 shrink-0" />
          <span>
            <strong>Standard Mode:</strong> GPU sensors are active, but Windows requires <strong>Administrator</strong> permission to read CPU, Motherboard, Fan, and Drive SMART temperatures. Launch the SpecSpark <code className="font-mono-num font-bold">.exe</code> as Admin for all sensors.
          </span>
        </div>
      )}

      {/* Live Sparkline Sensor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CPU Load */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <IconBadge icon={Cpu} color="orange" size="sm" />
              <div>
                <div className="text-sm font-extrabold text-slate-800">CPU Utilization</div>
                <div className="text-xs font-semibold text-slate-400 font-mono-num">
                  {Number(live?.cpu?.speed || specs.cpu.speed || 0).toFixed(2)} GHz
                </div>
              </div>
            </div>
            <div className="font-mono-num text-2xl font-extrabold text-orange-500">{Math.round(cpuLoad)}%</div>
          </div>
          <Sparkline data={history.cpuLoad} color="orange" height={60} />
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
            <MinNowMax values={history.cpuLoad} unit="%" />
          </div>
        </div>

        {/* Memory Usage */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <IconBadge icon={MemoryStick} color="emerald" size="sm" />
              <div>
                <div className="text-sm font-extrabold text-slate-800">Memory Load</div>
                <div className="text-xs font-semibold text-slate-400">Active physical RAM</div>
              </div>
            </div>
            <div className="font-mono-num text-2xl font-extrabold text-emerald-500">{Math.round(memPercent)}%</div>
          </div>
          <Sparkline data={history.memPercent} color="emerald" height={60} />
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
            <MinNowMax values={history.memPercent} unit="%" />
          </div>
        </div>

        {/* CPU Temperature */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <IconBadge icon={Thermometer} color="rose" size="sm" />
              <div>
                <div className="text-sm font-extrabold text-slate-800">CPU Temperature</div>
                <div className="text-xs font-semibold text-slate-400">ACPI / Package Thermal Sensor</div>
              </div>
            </div>
            <TempBadge temp={cpuTemp} compact />
          </div>

          {history.cpuTemp.length >= 2 ? (
            <>
              <Sparkline data={history.cpuTemp} color="rose" height={60} maxVal={100} />
              <div className="mt-3 pt-3 border-t border-slate-100">
                <MinNowMax values={history.cpuTemp} unit="°C" />
              </div>
            </>
          ) : (
            <div className="py-5 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500 leading-relaxed">
              Windows didn't expose a standard CPU thermal zone to non-admin apps on this motherboard. Drive & NVIDIA GPU temperatures (when available) are still monitored below!
            </div>
          )}
        </div>

        {/* GPU Live Sensor (NVIDIA or Fallback) */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <IconBadge icon={Monitor} color="violet" size="sm" />
              <div>
                <div className="text-sm font-extrabold text-slate-800">GPU Temperature & Load</div>
                <div className="text-xs font-semibold text-slate-400 truncate max-w-[180px]">
                  {live?.gpu?.name || specs.graphics.controllers?.[0]?.model || 'Graphics Adapter'}
                </div>
              </div>
            </div>
            <TempBadge temp={gpuTemp} compact />
          </div>

          {gpuLoad !== null || gpuTemp !== null ? (
            <>
              <Sparkline data={history.gpuTemp.length >= 2 ? history.gpuTemp : history.gpuLoad} color="violet" height={60} maxVal={100} />
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <MinNowMax values={history.gpuTemp.length ? history.gpuTemp : history.gpuLoad} unit={history.gpuTemp.length ? '°C' : '%'} />
                <div className="flex items-center gap-2">
                  {gpuHotspot !== null && (
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-lg bg-rose-50 text-rose-600">
                      Hotspot {gpuHotspot}°C
                    </span>
                  )}
                  {gpuLoad !== null && (
                    <span className="font-mono-num text-xs font-bold text-violet-600">{gpuLoad}% Load</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="py-5 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500 leading-relaxed">
              Waiting for GPU sensor readings…
            </div>
          )}
        </div>
      </div>

      {/* Motherboard Temps, Fan RPMs & RAM Temps (when exposed by LibreHardwareMonitor) */}
      {(moboTemps.length > 0 || moboFans.length > 0 || ramTemps.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(moboTemps.length > 0 || ramTemps.length > 0) && (
            <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
              <div className="flex items-center gap-2.5 mb-3">
                <IconBadge icon={CircuitBoard} color="amber" size="sm" />
                <h2 className="text-sm font-extrabold text-slate-800">Motherboard & RAM Temps</h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {moboTemps.map((t, i) => (
                  <div key={`mb-${i}`} className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600 truncate">{t.name}</span>
                    <TempBadge temp={Math.round(t.value)} compact />
                  </div>
                ))}
                {ramTemps.map((t, i) => (
                  <div key={`ram-${i}`} className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/60 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-700 truncate">{t.name}</span>
                    <TempBadge temp={Math.round(t.value)} compact />
                  </div>
                ))}
              </div>
            </div>
          )}

          {moboFans.length > 0 && (
            <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
              <div className="flex items-center gap-2.5 mb-3">
                <IconBadge icon={Fan} color="sky" size="sm" />
                <h2 className="text-sm font-extrabold text-slate-800">Cooling Fans</h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {moboFans.map((f, i) => (
                  <div key={`fan-${i}`} className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600 truncate">{f.name}</span>
                    <span className="font-mono-num text-xs font-extrabold text-sky-600">{f.value} RPM</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Drive Temperatures Row */}
      {specs.drives?.length > 0 && (
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center gap-2.5 mb-3">
            <IconBadge icon={HardDrive} color="sky" size="sm" />
            <h2 className="text-sm font-extrabold text-slate-800">Drive Temperatures</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {specs.drives.map((d) => {
              const dn = (d.name || '').toLowerCase();
              const liveD = liveStorage.find(
                (s) => s.name && (dn.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(dn))
              );
              const t = typeof liveD?.temp === 'number' ? Math.round(liveD.temp) : d.temperature;
              return (
                <div
                  key={d.id}
                  className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-700 truncate" title={d.name}>
                      {d.name}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400">{d.interfaceType} · {d.healthStatus}</div>
                  </div>
                  <TempBadge temp={t} compact />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
