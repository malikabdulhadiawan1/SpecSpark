import React from 'react';
import {
  Cpu,
  Monitor,
  MemoryStick,
  HardDrive,
  Sparkles,
  Fingerprint,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  BatteryCharging,
  Battery,
} from 'lucide-react';
import { IconBadge, RingGauge, TempBadge, CopyPill } from '../components/Visuals';
import {
  formatBytes,
  formatStorageCapacity,
  formatUptime,
  formatVram,
  cleanBrandName,
} from '../utils/format';

export default function OverviewView({ specs, live, onNavigate }) {
  const cpuLoad = live?.cpu?.load ?? 0;
  const cpuSpeed = live?.cpu?.speed || specs.cpu.speed || 0;
  const cpuTemp = live?.cpu?.temp ?? null;

  const memPercent = live?.memory?.percent ?? Math.round((specs.memory.used / specs.memory.total) * 100);
  const memUsed = live?.memory?.used ?? specs.memory.used;
  const memTotal = live?.memory?.total ?? specs.memory.total;
  const primaryRamStick = specs.memory.sticks?.[0];

  const primaryGpu = specs.graphics.controllers?.[0];
  const gpuTemp = live?.gpu?.temp ?? primaryGpu?.temperatureGpu ?? null;
  const gpuLoad = live?.gpu?.load ?? primaryGpu?.utilizationGpu ?? null;
  const primaryDisplay = specs.graphics.displays?.find((d) => d.main) || specs.graphics.displays?.[0];

  const drives = specs.drives || [];
  const allDrivesHealthy = drives.every((d) => d.healthStatus === 'Healthy');
  const totalDriveBytes = drives.reduce((acc, d) => acc + (d.size || 0), 0);
  const liveDriveTemps = (live?.storageTemps || [])
    .map((s) => (typeof s.temp === 'number' ? Math.round(s.temp) : null))
    .filter((t) => t !== null);
  const specDriveTemps = drives
    .map((d) => (typeof d.temperature === 'number' ? Math.round(d.temperature) : null))
    .filter((t) => t !== null);
  const allDriveTemps = [...liveDriveTemps, ...specDriveTemps];
  const hottestDriveTemp = allDriveTemps.length > 0 ? Math.max(...allDriveTemps) : null;

  const isHot = (cpuTemp !== null && cpuTemp >= 82) || (gpuTemp !== null && gpuTemp >= 85);
  const systemHealthy = allDrivesHealthy && !isHot;

  return (
    <div className="space-y-5 animate-view">
      {/* Cheerful System Status Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 p-6 text-white shadow-xl shadow-indigo-200/60">
        <div className="absolute -right-10 -top-12 w-52 h-52 rounded-full bg-white/15 blur-2xl pointer-events-none" />
        <div className="absolute right-28 -bottom-16 w-44 h-44 rounded-full bg-sky-300/20 blur-2xl pointer-events-none" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold tracking-wide">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-300" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-300" />
              </span>
              {systemHealthy ? 'All Systems Healthy & Cool' : 'Attention Needed — Check Temps or Drives'}
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight">{specs.os.hostname}</h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-white/15 text-xs font-semibold">
                {specs.os.distro}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                Uptime: <strong className="font-mono-num text-white">{formatUptime(live?.uptime ?? specs.os.uptime)}</strong>
              </span>
              <span>•</span>
              <span>
                {specs.system.manufacturer !== 'System manufacturer' ? specs.system.manufacturer : specs.baseboard.manufacturer}{' '}
                {specs.system.model !== 'System Product Name' ? specs.system.model : specs.baseboard.model}
              </span>
              {specs.battery?.hasBattery && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    {(live?.battery?.isCharging ?? specs.battery.isCharging) ? (
                      <BatteryCharging size={14} />
                    ) : (
                      <Battery size={14} />
                    )}
                    <strong className="font-mono-num text-white">
                      {live?.battery?.percent ?? specs.battery.percent}%
                    </strong>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Quick HWID Pill right on Hero */}
          <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center animate-float">
              <Fingerprint size={19} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/75">Hardware ID (HWID)</div>
              <div className="font-mono-num text-xs font-semibold text-white truncate max-w-[175px]" title={specs.hwid}>
                {specs.hwid}
              </div>
            </div>
            <CopyPill
              text={specs.hwid}
              label="Copy"
              className="!bg-white !text-indigo-600 hover:!bg-indigo-50 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Main 4 Clean Summary Cards — Progressive Disclosure */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CPU Card */}
        <button
          onClick={() => onNavigate('cpu')}
          className="group text-left bg-white/95 hover:bg-white rounded-3xl p-5 border border-slate-200/70 hover:border-orange-200 shadow-sm hover:shadow-xl hover:shadow-orange-100/60 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge icon={Cpu} color="orange" size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-500">Processor</span>
                  <ArrowUpRight
                    size={14}
                    className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </div>
                <h2 className="text-base font-extrabold text-slate-800 truncate mt-0.5" title={cleanBrandName(specs.cpu.brand)}>
                  {cleanBrandName(specs.cpu.brand)}
                </h2>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  {specs.cpu.physicalCores} Cores · {specs.cpu.cores} Threads ·{' '}
                  <span className="font-mono-num text-slate-600">{Number(cpuSpeed).toFixed(2)} GHz</span>
                </p>
              </div>
            </div>
            <RingGauge value={cpuLoad} color="orange" sublabel="LOAD" />
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <TempBadge temp={cpuTemp} />
            <span className="text-xs font-semibold text-slate-400 group-hover:text-orange-500 transition-colors">
              CPU & Board details →
            </span>
          </div>
        </button>

        {/* GPU Card */}
        <button
          onClick={() => onNavigate('gpu')}
          className="group text-left bg-white/95 hover:bg-white rounded-3xl p-5 border border-slate-200/70 hover:border-violet-200 shadow-sm hover:shadow-xl hover:shadow-violet-100/60 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge icon={Monitor} color="violet" size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-500">Graphics</span>
                  <ArrowUpRight
                    size={14}
                    className="text-slate-300 group-hover:text-violet-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </div>
                <h2 className="text-base font-extrabold text-slate-800 truncate mt-0.5" title={primaryGpu?.model}>
                  {cleanBrandName(primaryGpu?.model || 'Integrated Graphics')}
                </h2>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  {formatVram(primaryGpu?.vram)} VRAM
                  {primaryDisplay?.resolutionX
                    ? ` · ${primaryDisplay.resolutionX}×${primaryDisplay.resolutionY} @ ${primaryDisplay.refreshRate}Hz`
                    : ''}
                </p>
              </div>
            </div>

            {gpuLoad !== null ? (
              <RingGauge value={gpuLoad} color="violet" sublabel="GPU" />
            ) : (
              <div className="px-3.5 py-2 rounded-2xl bg-violet-50 border border-violet-100 text-right shrink-0">
                <div className="text-[10px] font-bold uppercase text-violet-400">VRAM</div>
                <div className="font-mono-num text-sm font-extrabold text-violet-700">{formatVram(primaryGpu?.vram)}</div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <TempBadge temp={gpuTemp} />
            <span className="text-xs font-semibold text-slate-400 group-hover:text-violet-500 transition-colors">
              GPU & Displays →
            </span>
          </div>
        </button>

        {/* RAM Card */}
        <button
          onClick={() => onNavigate('memory')}
          className="group text-left bg-white/95 hover:bg-white rounded-3xl p-5 border border-slate-200/70 hover:border-emerald-200 shadow-sm hover:shadow-xl hover:shadow-emerald-100/60 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge icon={MemoryStick} color="emerald" size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">Memory (RAM)</span>
                  <ArrowUpRight
                    size={14}
                    className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </div>
                <h2 className="text-base font-extrabold text-slate-800 mt-0.5">
                  {formatBytes(memTotal, 0)} {primaryRamStick?.type || 'RAM'}
                </h2>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">
                  <span className="font-mono-num text-slate-600">{formatBytes(memUsed)}</span> used ·{' '}
                  {primaryRamStick?.clockSpeed ? `${primaryRamStick.clockSpeed} MHz` : `${specs.memory.sticks?.length || 1} Slot(s)`}
                </p>
              </div>
            </div>
            <RingGauge value={memPercent} color="emerald" sublabel="USED" />
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              {specs.memory.sticks?.length || 0} Stick{specs.memory.sticks?.length === 1 ? '' : 's'} Installed
            </span>
            <span className="text-xs font-semibold text-slate-400 group-hover:text-emerald-500 transition-colors">
              Slots & Speed →
            </span>
          </div>
        </button>

        {/* Storage & Health Card */}
        <button
          onClick={() => onNavigate('storage')}
          className="group text-left bg-white/95 hover:bg-white rounded-3xl p-5 border border-slate-200/70 hover:border-sky-200 shadow-sm hover:shadow-xl hover:shadow-sky-100/60 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge icon={HardDrive} color="sky" size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-500">Drives & Health</span>
                  <ArrowUpRight
                    size={14}
                    className="text-slate-300 group-hover:text-sky-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </div>
                <h2 className="text-base font-extrabold text-slate-800 mt-0.5">
                  {drives.length} Physical Drive{drives.length === 1 ? '' : 's'} · {formatStorageCapacity(totalDriveBytes)}
                </h2>
                <p className="text-xs font-semibold text-slate-400 truncate mt-0.5" title={drives[0]?.name}>
                  {drives[0]?.name || 'Primary Storage'}
                </p>
              </div>
            </div>

            <div
              className={`px-3 py-2 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${
                allDrivesHealthy
                  ? 'bg-emerald-50 border-emerald-200/70 text-emerald-600'
                  : 'bg-amber-50 border-amber-200/70 text-amber-600'
              }`}
            >
              {allDrivesHealthy ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
              <span className="text-[10px] font-bold mt-1">{allDrivesHealthy ? 'Healthy' : 'Check'}</span>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <TempBadge temp={hottestDriveTemp} />
            <span className="text-xs font-semibold text-slate-400 group-hover:text-sky-500 transition-colors">
              SMART & Partitions →
            </span>
          </div>
        </button>
      </div>

      {/* Bottom Compact Strip: Motherboard & Quick Sensors */}
      <div className="bg-white/90 rounded-3xl px-5 py-4 border border-slate-200/70 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <Sparkles size={19} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-400">Motherboard & BIOS</div>
            <div className="text-sm font-bold text-slate-700 truncate">
              {specs.baseboard.manufacturer} {specs.baseboard.model} ·{' '}
              <span className="text-slate-500 font-semibold">BIOS {specs.bios.version}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('sensors')}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold shadow-md shadow-rose-200 hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
        >
          Open Live Sensors →
        </button>
      </div>
    </div>
  );
}
