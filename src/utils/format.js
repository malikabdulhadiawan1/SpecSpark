export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes <= 0) return '0 GB';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  const val = bytes / Math.pow(k, i);
  return `${val.toFixed(i >= 3 ? decimals : 0)} ${sizes[i]}`;
}

export function formatStorageCapacity(bytes) {
  if (!bytes || bytes <= 0) return 'Unknown';
  const gb = bytes / 1e9;
  if (gb >= 950) return `${(gb / 1000).toFixed(2).replace(/\.00$/, '')} TB`;
  return `${Math.round(gb)} GB`;
}

export function formatUptime(seconds) {
  if (!seconds || seconds < 0) return 'Just started';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatVram(mb) {
  if (!mb || mb <= 0) return 'Shared';
  if (mb >= 1024) {
    const gb = mb / 1024;
    return `${Number.isInteger(gb) ? gb : gb.toFixed(1)} GB`;
  }
  return `${Math.round(mb)} MB`;
}

export function cleanBrandName(name) {
  if (!name) return 'Unknown';
  return name
    .replace(/\(R\)/gi, '')
    .replace(/\(TM\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatFullSpecsReport(specs, live) {
  if (!specs) return '';
  const lines = [];
  const hr = '────────────────────────────────────────';

  lines.push('✨ PC SPECIFICATIONS REPORT (SpecSpark)');
  lines.push(hr);

  // System & OS
  lines.push('💻 SYSTEM & OS');
  lines.push(`• Device Name : ${specs.os.hostname}`);
  lines.push(`• OS          : ${specs.os.distro} (${specs.os.arch}) Build ${specs.os.build || specs.os.release}`);
  lines.push(`• HWID        : ${specs.hwid}`);
  lines.push(`• Uptime      : ${formatUptime(live?.uptime ?? specs.os.uptime)}`);
  lines.push('');

  // CPU
  const cpuTemp = live?.cpu?.temp != null ? ` | Temp: ${live.cpu.temp}°C` : '';
  lines.push('🔥 PROCESSOR (CPU)');
  lines.push(`• Model       : ${cleanBrandName(specs.cpu.brand)}`);
  lines.push(`• Cores       : ${specs.cpu.physicalCores} Physical Cores / ${specs.cpu.cores} Threads`);
  lines.push(`• Clock Speed : Base ${specs.cpu.speed} GHz${specs.cpu.speedMax > specs.cpu.speed ? ` (Boost ${specs.cpu.speedMax} GHz)` : ''}${cpuTemp}`);
  lines.push('');

  // Motherboard & BIOS
  lines.push('🧩 MOTHERBOARD & BIOS');
  lines.push(`• Motherboard : ${specs.baseboard.manufacturer} ${specs.baseboard.model}`);
  lines.push(`• BIOS        : ${specs.bios.vendor} ${specs.bios.version}${specs.bios.releaseDate ? ` (${specs.bios.releaseDate})` : ''}`);
  lines.push('');

  // Graphics
  lines.push('🎮 GRAPHICS (GPU)');
  (specs.graphics.controllers || []).forEach((g, idx) => {
    const isPrimary = idx === 0 && live?.gpu;
    const temp = isPrimary ? live.gpu.temp : g.temperatureGpu;
    const hotspot = isPrimary ? live.gpu.hotspot : g.hotspotGpu;
    const tempStr = temp != null ? ` | Temp: ${temp}°C${hotspot != null ? ` (Hotspot ${hotspot}°C)` : ''}` : '';
    lines.push(`• GPU #${idx + 1}      : ${cleanBrandName(g.model)} (${formatVram(g.vram)} VRAM)${tempStr}`);
    if (g.driverVersion && g.driverVersion !== 'N/A') {
      lines.push(`  Driver      : ${g.driverVersion}`);
    }
  });
  (specs.graphics.displays || []).forEach((d, idx) => {
    if (d.resolutionX && d.resolutionY) {
      lines.push(`• Display #${idx + 1}  : ${d.model || 'Monitor'} — ${d.resolutionX}×${d.resolutionY} @ ${d.refreshRate || 60}Hz${d.main ? ' (Primary)' : ''}`);
    }
  });
  lines.push('');

  // Memory
  const sticks = specs.memory.sticks || [];
  lines.push('⚡ MEMORY (RAM)');
  lines.push(`• Total RAM   : ${formatBytes(specs.memory.total, 0)}${sticks[0]?.type ? ` ${sticks[0].type}` : ''}${sticks[0]?.clockSpeed ? ` @ ${sticks[0].clockSpeed} MHz` : ''}`);
  sticks.forEach((s, idx) => {
    lines.push(`  Slot #${idx + 1}     : ${formatBytes(s.size, 0)} ${s.type} ${s.clockSpeed ? `${s.clockSpeed} MHz ` : ''}(${s.manufacturer} · ${s.formFactor})`);
  });
  lines.push('');

  // Storage
  const liveStorage = live?.storageTemps || [];
  lines.push('💾 STORAGE & HEALTH');
  (specs.drives || []).forEach((d, idx) => {
    const dn = (d.name || '').toLowerCase();
    const liveD = liveStorage.find(
      (s) => s.name && (dn.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(dn))
    );
    const t = typeof liveD?.temp === 'number' ? Math.round(liveD.temp) : d.temperature;
    const tempStr = t != null ? ` | ${t}°C` : '';
    const hrsStr = d.powerOnHours != null ? ` | ${d.powerOnHours.toLocaleString()} hrs` : '';
    lines.push(`• Drive #${idx + 1}    : ${d.name} — ${formatStorageCapacity(d.size)} (${d.interfaceType} ${d.mediaType}) | Health: ${d.healthStatus}${tempStr}${hrsStr}`);
  });

  if (specs.partitions?.length) {
    const parts = specs.partitions
      .map((p) => `${p.mount} ${formatBytes(p.available)} free / ${formatBytes(p.size)} (${p.use}% used)`)
      .join(' | ');
    lines.push(`• Volumes     : ${parts}`);
  }

  lines.push(hr);
  lines.push('Generated by SpecSpark — Made by Uppercase.space with <3 | Product of Pakistan');
  return lines.join('\n');
}
