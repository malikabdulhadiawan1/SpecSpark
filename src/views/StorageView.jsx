import React from 'react';
import { HardDrive, CheckCircle2, AlertTriangle, Clock, ShieldCheck, Database } from 'lucide-react';
import { IconBadge, TempBadge, DetailRow, ExpandableSection } from '../components/Visuals';
import { formatBytes, formatStorageCapacity } from '../utils/format';

export default function StorageView({ specs, live }) {
  const drives = specs.drives || [];
  const partitions = specs.partitions || [];
  const liveStorage = live?.storageTemps || [];

  const getLiveDrive = (drive) => {
    const dn = (drive.name || '').toLowerCase();
    return liveStorage.find(
      (s) => s.name && (dn.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(dn))
    );
  };

  return (
    <div className="space-y-5 animate-view">
      {/* Physical Drives — CrystalDiskInfo inspired, bright & friendly */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h1 className="text-base font-extrabold text-slate-800">Physical Drives & SMART Health</h1>
            <p className="text-xs text-slate-400">Real-time health status, drive temperatures, and wear stats</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">
            {drives.length} Drive{drives.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="space-y-4">
          {drives.map((drive) => {
            const healthy = drive.healthStatus === 'Healthy';
            const liveD = getLiveDrive(drive);
            const driveTemp =
              typeof liveD?.temp === 'number' ? Math.round(liveD.temp) : drive.temperature;
            const lifeLeft =
              typeof liveD?.life === 'number'
                ? liveD.life
                : typeof drive.wear === 'number'
                ? Math.max(0, 100 - drive.wear)
                : null;

            return (
              <div
                key={drive.id}
                className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <IconBadge icon={HardDrive} color={healthy ? 'sky' : 'amber'} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold">
                          {drive.interfaceType}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                          {drive.mediaType}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-slate-500">
                          {formatStorageCapacity(drive.size)}
                        </span>
                      </div>

                      <h2 className="text-base font-extrabold text-slate-800 truncate mt-1" title={drive.name}>
                        {drive.name}
                      </h2>

                      <div className="flex flex-wrap items-center gap-2.5 mt-2">
                        <TempBadge temp={driveTemp} />

                        {drive.powerOnHours !== null && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                            <Clock size={12} />
                            <span className="font-mono-num">{drive.powerOnHours.toLocaleString()}</span> hrs on
                          </span>
                        )}

                        {lifeLeft !== null && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                            <ShieldCheck size={12} />
                            <span className="font-mono-num">{lifeLeft}%</span> life left
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Big Friendly Health Pill */}
                  <div
                    className={`px-4 py-2.5 rounded-2xl border flex items-center gap-2 shrink-0 ${
                      healthy
                        ? 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
                        : 'bg-amber-50 border-amber-200/80 text-amber-700'
                    }`}
                  >
                    {healthy ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">Health</div>
                      <div className="text-sm font-extrabold leading-tight">{drive.healthStatus}</div>
                    </div>
                  </div>
                </div>

                {/* Expandable SMART & Hardware Identifiers */}
                <div className="mt-4">
                  <ExpandableSection title="Drive SMART & Hardware Info" subtitle="Serial number, firmware, and error counters">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 mt-1">
                      <div>
                        <DetailRow label="Operational Status" value={drive.operationalStatus} />
                        <DetailRow label="Serial Number" value={drive.serialNum} mono />
                        <DetailRow label="Firmware" value={drive.firmwareRevision} mono />
                      </div>
                      <div>
                        <DetailRow label="Read Errors" value={drive.readErrors !== null ? String(drive.readErrors) : '0 / N/A'} mono />
                        <DetailRow label="Write Errors" value={drive.writeErrors !== null ? String(drive.writeErrors) : '0 / N/A'} mono />
                        <DetailRow label="Wear Level" value={drive.wear !== null ? `${drive.wear}% used` : 'Not Reported'} mono />
                      </div>
                    </div>
                  </ExpandableSection>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Disk Partitions / Volumes */}
      {partitions.length > 0 && (
        <div className="bg-white/95 rounded-3xl p-5 border border-slate-200/70 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <IconBadge icon={Database} color="violet" size="sm" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-800">Local Volumes & Free Space</h2>
              <p className="text-xs text-slate-400">Quick overview of your drive partitions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {partitions.map((p, idx) => {
              const highUsage = p.use >= 85;
              return (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 font-mono-num text-xs font-extrabold text-slate-800">
                        {p.mount}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">{p.type}</span>
                    </div>
                    <span
                      className={`font-mono-num text-xs font-extrabold ${
                        highUsage ? 'text-rose-600' : 'text-sky-600'
                      }`}
                    >
                      {p.use}% used
                    </span>
                  </div>

                  <div className="h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        highUsage
                          ? 'bg-gradient-to-r from-orange-400 to-rose-500'
                          : 'bg-gradient-to-r from-sky-400 to-indigo-500'
                      }`}
                      style={{ width: `${Math.min(100, p.use)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-2 text-[11px] font-semibold text-slate-500">
                    <span>
                      Used: <strong className="font-mono-num text-slate-700">{formatBytes(p.used)}</strong>
                    </span>
                    <span>
                      Free: <strong className="font-mono-num text-emerald-600">{formatBytes(p.available)}</strong> / {formatBytes(p.size)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
