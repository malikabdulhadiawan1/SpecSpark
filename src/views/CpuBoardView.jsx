import React from 'react';
import { Cpu, CircuitBoard, Fingerprint, ShieldCheck } from 'lucide-react';
import {
  IconBadge,
  Sparkline,
  TempBadge,
  CopyPill,
  DetailRow,
  ExpandableSection,
} from '../components/Visuals';
import { cleanBrandName, formatBytes } from '../utils/format';

export default function CpuBoardView({ specs, live, history }) {
  const cpuLoad = live?.cpu?.load ?? 0;
  const cpuSpeed = live?.cpu?.speed || specs.cpu.speed || 0;
  const cpuTemp = live?.cpu?.temp ?? null;
  const coresLoad = live?.cpu?.cores || [];

  return (
    <div className="space-y-5 animate-view">
      {/* CPU Hero Card */}
      <div className="bg-white/95 rounded-3xl p-6 border border-slate-200/70 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <IconBadge icon={Cpu} color="orange" size="lg" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-500">Processor</span>
              <h1 className="text-xl font-extrabold text-slate-800 mt-0.5">
                {cleanBrandName(specs.cpu.brand)}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                  {specs.cpu.physicalCores} Cores / {specs.cpu.cores} Threads
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold font-mono-num">
                  Base {specs.cpu.speed} GHz
                </span>
                {specs.cpu.speedMax > specs.cpu.speed && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold font-mono-num">
                    Boost {specs.cpu.speedMax} GHz
                  </span>
                )}
                <TempBadge temp={cpuTemp} />
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-bold text-slate-400">Live Load</div>
            <div className="font-mono-num text-3xl font-extrabold text-slate-800">{Math.round(cpuLoad)}%</div>
            <div className="font-mono-num text-xs font-semibold text-orange-500">{Number(cpuSpeed).toFixed(2)} GHz now</div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-400">Live CPU Activity</span>
            <span className="text-[11px] font-semibold text-slate-400">Last 60s</span>
          </div>
          <Sparkline data={history.cpuLoad} color="orange" height={64} />
        </div>
      </div>

      {/* Motherboard & HWID Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Motherboard & BIOS */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <IconBadge icon={CircuitBoard} color="amber" size="md" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-500">Motherboard & BIOS</div>
              <div className="text-sm font-extrabold text-slate-800 truncate">
                {specs.baseboard.manufacturer} {specs.baseboard.model}
              </div>
            </div>
          </div>
          <DetailRow label="Board Manufacturer" value={specs.baseboard.manufacturer} />
          <DetailRow label="Board Model" value={specs.baseboard.model} />
          <DetailRow label="BIOS Vendor" value={specs.bios.vendor} />
          <DetailRow label="BIOS Version" value={specs.bios.version} mono />
          <DetailRow label="BIOS Release Date" value={specs.bios.releaseDate || 'N/A'} mono />
        </div>

        {/* HWID & System Identity */}
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-3">
                <IconBadge icon={Fingerprint} color="violet" size="md" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-violet-500">System Identity</div>
                  <div className="text-sm font-extrabold text-slate-800">Hardware ID (HWID)</div>
                </div>
              </div>
              <CopyPill text={specs.hwid} label="Copy HWID" />
            </div>

            <div className="p-3.5 rounded-2xl bg-violet-50/70 border border-violet-100 mb-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-violet-400">Machine UUID / HWID</div>
              <div className="font-mono-num text-xs font-bold text-violet-800 break-all mt-1">{specs.hwid}</div>
            </div>

            <DetailRow label="Device Name" value={specs.os.hostname} />
            <DetailRow label="Operating System" value={`${specs.os.distro} (${specs.os.arch})`} />
            <DetailRow label="OS Build" value={specs.os.build || specs.os.release} mono />
          </div>
        </div>
      </div>

      {/* Expandable Technical Details (CPU-Z depth on demand) */}
      <ExpandableSection
        title="Deep CPU & Core Details"
        subtitle="Stepping, socket, cache sizes, virtualization, and per-thread activity"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 mt-2">
          <div>
            <DetailRow label="Socket" value={specs.cpu.socket} />
            <DetailRow label="Family / Model / Stepping" value={`${specs.cpu.family} / ${specs.cpu.model} / ${specs.cpu.stepping}`} mono />
            <DetailRow
              label="Virtualization"
              value={
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <ShieldCheck size={13} />
                  {specs.cpu.virtualization ? 'Supported' : 'Not Detected'}
                </span>
              }
            />
          </div>
          <div>
            <DetailRow label="L1 Cache" value={specs.cpu.cache?.l1d ? formatBytes(specs.cpu.cache.l1d, 0) : 'N/A'} mono />
            <DetailRow label="L2 Cache" value={specs.cpu.cache?.l2 ? formatBytes(specs.cpu.cache.l2, 0) : 'N/A'} mono />
            <DetailRow label="L3 Cache" value={specs.cpu.cache?.l3 ? formatBytes(specs.cpu.cache.l3, 0) : 'N/A'} mono />
          </div>
        </div>

        {coresLoad.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-500 mb-2.5">Per-Thread Live Activity</div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
              {coresLoad.map((val, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-2 text-center border border-slate-100">
                  <div className="text-[10px] font-bold text-slate-400">T{i}</div>
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden my-1.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-400 to-rose-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, val)}%` }}
                    />
                  </div>
                  <div className="font-mono-num text-[11px] font-bold text-slate-700">{val}%</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </ExpandableSection>
    </div>
  );
}
