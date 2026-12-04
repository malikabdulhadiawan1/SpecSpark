const si = require('systeminformation');
const { execFile } = require('child_process');
const os = require('os');
const { getLatestSensors } = require('./sensorBridge.cjs');

function runPowerShellJson(script, timeoutMs = 4000) {
  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 1024 },
      (err, stdout) => {
        if (err || !stdout || !stdout.trim()) {
          return resolve(null);
        }
        try {
          resolve(JSON.parse(stdout.trim()));
        } catch {
          resolve(null);
        }
      }
    );
  });
}

async function getWindowsStorageHealth() {
  if (process.platform !== 'win32') return [];
  const ps = `
    $disks = Get-PhysicalDisk -ErrorAction SilentlyContinue | ForEach-Object {
      $rel = $_ | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue
      [PSCustomObject]@{
        FriendlyName = $_.FriendlyName
        SerialNumber = ($_.SerialNumber -replace '\\s+', '')
        MediaType = [string]$_.MediaType
        BusType = [string]$_.BusType
        HealthStatus = [string]$_.HealthStatus
        OperationalStatus = [string]$_.OperationalStatus
        Size = $_.Size
        Temperature = if ($rel -and $rel.Temperature -gt 0 -and $rel.Temperature -lt 120) { [int]$rel.Temperature } else { $null }
        Wear = if ($rel -and $null -ne $rel.Wear) { [int]$rel.Wear } else { $null }
        PowerOnHours = if ($rel -and $rel.PowerOnHours -gt 0) { [int]$rel.PowerOnHours } else { $null }
        ReadErrors = if ($rel -and $null -ne $rel.ReadErrorsTotal) { [int]$rel.ReadErrorsTotal } else { $null }
        WriteErrors = if ($rel -and $null -ne $rel.WriteErrorsTotal) { [int]$rel.WriteErrorsTotal } else { $null }
      }
    }
    if ($disks) { $disks | ConvertTo-Json -Compress }
  `;
  const result = await runPowerShellJson(ps, 5000);
  if (!result) return [];
  return Array.isArray(result) ? result : [result];
}

async function getWindowsThermalZoneTemp() {
  if (process.platform !== 'win32') return null;
  const ps = `
    $t = Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($t -and $t.CurrentTemperature) {
      $c = [math]::Round(($t.CurrentTemperature / 10) - 273.15, 1)
      if ($c -gt 5 -and $c -lt 120) { [PSCustomObject]@{ temp = $c } | ConvertTo-Json -Compress }
    }
  `;
  const result = await runPowerShellJson(ps, 2500);
  return result && typeof result.temp === 'number' ? result.temp : null;
}

function getNvidiaLive() {
  return new Promise((resolve) => {
    execFile(
      'nvidia-smi',
      [
        '--query-gpu=name,temperature.gpu,utilization.gpu,memory.used,memory.total,fan.speed,clocks.current.graphics',
        '--format=csv,noheader,nounits',
      ],
      { timeout: 2500, windowsHide: true },
      (err, stdout) => {
        if (err || !stdout || !stdout.trim()) return resolve(null);
        const lines = stdout.trim().split(/\r?\n/);
        const gpus = lines.map((line) => {
          const parts = line.split(',').map((s) => s.trim());
          const num = (v) => {
            const n = Number(v);
            return Number.isFinite(n) ? n : null;
          };
          return {
            name: parts[0] || 'NVIDIA GPU',
            temperature: num(parts[1]),
            utilization: num(parts[2]),
            memoryUsed: num(parts[3]),
            memoryTotal: num(parts[4]),
            fanSpeed: num(parts[5]),
            clockGraphics: num(parts[6]),
          };
        });
        resolve(gpus);
      }
    );
  });
}

function normalizeSerial(s) {
  return (s || '').toString().replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
}

async function getSystemSpecs() {
  const [
    system,
    uuid,
    baseboard,
    bios,
    cpu,
    graphics,
    mem,
    memLayout,
    diskLayout,
    fsSize,
    osInfo,
    battery,
    winDisks,
    nvidiaGpus,
  ] = await Promise.all([
    si.system().catch(() => ({})),
    si.uuid().catch(() => ({})),
    si.baseboard().catch(() => ({})),
    si.bios().catch(() => ({})),
    si.cpu().catch(() => ({})),
    si.graphics().catch(() => ({ controllers: [], displays: [] })),
    si.mem().catch(() => ({})),
    si.memLayout().catch(() => []),
    si.diskLayout().catch(() => []),
    si.fsSize().catch(() => []),
    si.osInfo().catch(() => ({})),
    si.battery().catch(() => ({ hasBattery: false })),
    getWindowsStorageHealth().catch(() => []),
    getNvidiaLive().catch(() => null),
  ]);

  const bridge = getLatestSensors();

  // Merge Windows PhysicalDisk health/SMART/temp data + LibreHardwareMonitor storage temps
  const mergedDrives = (diskLayout || []).map((disk, idx) => {
    const dSerial = normalizeSerial(disk.serialNum);
    const dName = (disk.name || '').toLowerCase();
    const match =
      winDisks.find((w) => dSerial && normalizeSerial(w.SerialNumber) === dSerial) ||
      winDisks.find((w) => w.FriendlyName && dName.includes(w.FriendlyName.toLowerCase())) ||
      winDisks[idx] ||
      null;

    const lhmDrive = (bridge?.storage || []).find(
      (s) =>
        s.name &&
        (dName.includes(s.name.toLowerCase()) ||
          s.name.toLowerCase().includes(dName) ||
          (match?.FriendlyName && s.name.toLowerCase().includes(match.FriendlyName.toLowerCase())))
    );

    const healthRaw = match?.HealthStatus || disk.smartStatus || 'Healthy';
    const health =
      healthRaw === 'Ok' || healthRaw === 'Healthy' || healthRaw === 'OK'
        ? 'Healthy'
        : healthRaw === 'unknown' || !healthRaw
        ? 'Healthy'
        : healthRaw;

    const temperature =
      typeof lhmDrive?.temp === 'number'
        ? Math.round(lhmDrive.temp)
        : typeof match?.Temperature === 'number'
        ? match.Temperature
        : typeof disk.temperature === 'number' && disk.temperature > 0
        ? disk.temperature
        : null;

    const wear =
      typeof match?.Wear === 'number'
        ? match.Wear
        : typeof lhmDrive?.life === 'number'
        ? Math.max(0, 100 - lhmDrive.life)
        : null;

    const busType = match?.BusType || disk.interfaceType || 'Storage';
    const mediaType =
      match?.MediaType && match.MediaType !== 'Unspecified'
        ? match.MediaType
        : disk.type || 'SSD';

    return {
      id: `drive-${idx}`,
      name: disk.name || match?.FriendlyName || `Drive ${idx + 1}`,
      vendor: disk.vendor || '',
      size: disk.size || match?.Size || 0,
      mediaType,
      interfaceType: busType,
      healthStatus: health,
      operationalStatus: match?.OperationalStatus || 'OK',
      temperature,
      wear,
      powerOnHours: match?.PowerOnHours ?? null,
      readErrors: match?.ReadErrors ?? null,
      writeErrors: match?.WriteErrors ?? null,
      serialNum: disk.serialNum || match?.SerialNumber || 'N/A',
      firmwareRevision: disk.firmwareRevision || 'N/A',
    };
  });

  // Merge LibreHardwareMonitor + NVIDIA live telemetry into graphics controllers
  const controllers = (graphics.controllers || []).map((ctrl) => {
    const modelLower = (ctrl.model || '').toLowerCase();
    const lhmGpu = (bridge?.gpus || []).find(
      (g) => g.name && (modelLower.includes(g.name.toLowerCase()) || g.name.toLowerCase().includes(modelLower))
    );
    const nv =
      nvidiaGpus &&
      nvidiaGpus.find(
        (n) => modelLower.includes('nvidia') || (ctrl.vendor || '').toLowerCase().includes('nvidia')
      );
    return {
      vendor: ctrl.vendor || 'Unknown',
      model: ctrl.model || 'Graphics Adapter',
      vram: ctrl.vram || lhmGpu?.vramTotal || nv?.memoryTotal || 0,
      vramDynamic: Boolean(ctrl.vramDynamic),
      bus: ctrl.bus || 'PCIe',
      driverVersion: ctrl.driverVersion || 'N/A',
      driverDate: ctrl.driverDate || '',
      temperatureGpu: lhmGpu?.temp ?? nv?.temperature ?? ctrl.temperatureGpu ?? null,
      hotspotGpu: lhmGpu?.hotspot ?? null,
      utilizationGpu: lhmGpu?.load ?? nv?.utilization ?? ctrl.utilizationGpu ?? null,
      memoryUsed: lhmGpu?.vramUsed ?? nv?.memoryUsed ?? ctrl.memoryUsed ?? null,
      memoryTotal: lhmGpu?.vramTotal ?? nv?.memoryTotal ?? ctrl.vram ?? null,
      fanSpeed: lhmGpu?.fanPercent ?? nv?.fanSpeed ?? ctrl.fanSpeed ?? null,
      fanRpm: lhmGpu?.fanRpm ?? null,
      clockCore: lhmGpu?.clockCore ?? nv?.clockGraphics ?? ctrl.clockCore ?? null,
    };
  });

  // Sort controllers so real dedicated GPUs (non-virtual, higher VRAM) come first
  controllers.sort((a, b) => {
    const aVirt = /virtual|mirror|parsec|mumu|spacedesk|microsoft basic/i.test(a.model || '');
    const bVirt = /virtual|mirror|parsec|mumu|spacedesk|microsoft basic/i.test(b.model || '');
    if (aVirt !== bVirt) return aVirt ? 1 : -1;
    return (b.vram || 0) - (a.vram || 0);
  });

  const hwid =
    (uuid.hardware && uuid.hardware !== '-' && uuid.hardware) ||
    (system.uuid && system.uuid !== '-' && system.uuid) ||
    (uuid.os && uuid.os !== '-' && uuid.os) ||
    'Unavailable';

  return {
    fetchedAt: Date.now(),
    hwid,
    system: {
      manufacturer: system.manufacturer || 'PC',
      model: system.model || 'Desktop / Laptop',
      serial: system.serial || 'N/A',
      uuid: system.uuid || hwid,
      sku: system.sku || '',
    },
    os: {
      distro: osInfo.distro || os.type(),
      release: osInfo.release || os.release(),
      build: osInfo.build || '',
      arch: osInfo.arch || os.arch(),
      hostname: osInfo.hostname || os.hostname(),
      uptime: os.uptime(),
    },
    baseboard: {
      manufacturer: baseboard.manufacturer || 'Unknown',
      model: baseboard.model || 'Motherboard',
      version: baseboard.version || '',
      serial: baseboard.serial || 'N/A',
      memMax: baseboard.memMax || null,
      memSlots: baseboard.memSlots || null,
    },
    bios: {
      vendor: bios.vendor || 'Unknown',
      version: bios.version || 'N/A',
      releaseDate: bios.releaseDate || '',
    },
    cpu: {
      manufacturer: cpu.manufacturer || '',
      brand: cpu.brand || os.cpus()[0]?.model || 'Processor',
      speed: cpu.speed || 0,
      speedMax: cpu.speedMax || cpu.speed || 0,
      cores: cpu.cores || os.cpus().length,
      physicalCores: cpu.physicalCores || Math.max(1, Math.floor(os.cpus().length / 2)),
      socket: cpu.socket || 'N/A',
      stepping: cpu.stepping || 'N/A',
      family: cpu.family || 'N/A',
      model: cpu.model || 'N/A',
      virtualization: Boolean(cpu.virtualization),
      cache: cpu.cache || {},
    },
    graphics: {
      controllers,
      displays: (graphics.displays || []).map((d) => ({
        model: d.model || 'Display',
        main: Boolean(d.main),
        resolutionX: d.currentResX || d.resolutionX || 0,
        resolutionY: d.currentResY || d.resolutionY || 0,
        refreshRate: d.currentRefreshRate || 60,
        connection: d.connection || '',
      })),
    },
    memory: {
      total: mem.total || os.totalmem(),
      used: mem.active || mem.used || os.totalmem() - os.freemem(),
      available: mem.available || os.freemem(),
      sticks: (memLayout || []).map((m, idx) => ({
        id: `ram-${idx}`,
        size: m.size || 0,
        bank: m.bank || `Slot ${idx + 1}`,
        type: m.type || 'DDR',
        clockSpeed: m.clockSpeed || 0,
        formFactor: m.formFactor || 'DIMM',
        manufacturer: m.manufacturer || 'Unknown',
        partNum: (m.partNum || '').trim(),
        voltage: m.voltageConfigured || null,
      })),
    },
    drives: mergedDrives,
    partitions: (fsSize || []).map((p) => ({
      fs: p.fs,
      mount: p.mount,
      type: p.type,
      size: p.size,
      used: p.used,
      available: p.available,
      use: Math.round((p.use || 0) * 10) / 10,
    })),
    battery: {
      hasBattery: Boolean(battery.hasBattery),
      percent: battery.percent ?? null,
      isCharging: Boolean(battery.isCharging),
      cycleCount: battery.cycleCount ?? null,
      maxCapacity: battery.maxCapacity ?? null,
      designedCapacity: battery.designedCapacity ?? null,
    },
  };
}

let cachedThermalSupported = true;

async function getLiveMetrics() {
  const bridge = getLatestSensors();
  const [load, speed, temp, mem, nvidiaGpus, battery] = await Promise.all([
    si.currentLoad().catch(() => ({ currentLoad: 0, cpus: [] })),
    si.cpuCurrentSpeed().catch(() => ({ avg: 0 })),
    bridge?.cpu?.temp != null ? Promise.resolve({ main: bridge.cpu.temp }) : si.cpuTemperature().catch(() => ({ main: null })),
    si.mem().catch(() => ({ total: os.totalmem(), active: os.totalmem() - os.freemem(), available: os.freemem() })),
    bridge?.gpus?.length ? Promise.resolve(null) : getNvidiaLive().catch(() => null),
    si.battery().catch(() => ({ hasBattery: false })),
  ]);

  let cpuTemp =
    typeof bridge?.cpu?.temp === 'number'
      ? Math.round(bridge.cpu.temp)
      : typeof temp?.main === 'number' && temp.main > 0 && temp.main < 120
      ? Math.round(temp.main)
      : null;

  if (cpuTemp === null && cachedThermalSupported) {
    const fallbackTemp = await getWindowsThermalZoneTemp();
    if (fallbackTemp !== null) {
      cpuTemp = Math.round(fallbackTemp);
    } else {
      cachedThermalSupported = false;
    }
  }

  const memTotal = mem.total || os.totalmem();
  const memUsed = mem.active || mem.used || memTotal - os.freemem();
  const memPercent = memTotal > 0 ? Math.round((memUsed / memTotal) * 1000) / 10 : 0;

  const lhmGpu = bridge?.gpus?.[0] || null;
  const gpuLive = lhmGpu
    ? {
        name: lhmGpu.name,
        temp: typeof lhmGpu.temp === 'number' ? Math.round(lhmGpu.temp) : null,
        hotspot: typeof lhmGpu.hotspot === 'number' ? Math.round(lhmGpu.hotspot) : null,
        load: typeof lhmGpu.load === 'number' ? Math.round(lhmGpu.load) : null,
        vramUsed: lhmGpu.vramUsed ?? null,
        vramTotal: lhmGpu.vramTotal ?? null,
        fanSpeed: lhmGpu.fanPercent != null ? Math.round(lhmGpu.fanPercent) : null,
        fanRpm: lhmGpu.fanRpm ?? null,
        clockCore: lhmGpu.clockCore ?? null,
      }
    : nvidiaGpus && nvidiaGpus[0]
    ? {
        name: nvidiaGpus[0].name,
        temp: nvidiaGpus[0].temperature,
        hotspot: null,
        load: nvidiaGpus[0].utilization,
        vramUsed: nvidiaGpus[0].memoryUsed,
        vramTotal: nvidiaGpus[0].memoryTotal,
        fanSpeed: nvidiaGpus[0].fanSpeed,
        fanRpm: null,
        clockCore: nvidiaGpus[0].clockGraphics,
      }
    : null;

  return {
    timestamp: Date.now(),
    uptime: os.uptime(),
    isAdmin: Boolean(bridge?.isAdmin),
    cpu: {
      load: Math.round((load.currentLoad || 0) * 10) / 10,
      speed: speed.avg || 0,
      temp: cpuTemp,
      power: bridge?.cpu?.power ?? null,
      cores: (load.cpus || []).slice(0, 32).map((c) => Math.round(c.load || 0)),
    },
    memory: {
      used: memUsed,
      total: memTotal,
      available: mem.available || os.freemem(),
      percent: memPercent,
      temps: bridge?.memory?.temps || [],
    },
    gpu: gpuLive,
    motherboard: bridge?.motherboard || { name: null, temps: [], fans: [] },
    storageTemps: bridge?.storage || [],
    battery: battery.hasBattery
      ? {
          hasBattery: true,
          percent: battery.percent,
          isCharging: battery.isCharging,
        }
      : { hasBattery: false },
  };
}

module.exports = {
  getSystemSpecs,
  getLiveMetrics,
};
