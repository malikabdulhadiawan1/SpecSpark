const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

let bridgeProcess = null;
let latestSnapshot = null;
let buffer = '';

function getBridgeExePath() {
  const candidates = [
    path.join(process.resourcesPath || '', 'sensor-bridge', 'SensorBridge.exe'),
    path.join(__dirname, '..', 'sensor-bridge', 'bin', 'SensorBridge.exe'),
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

function startSensorBridge() {
  if (bridgeProcess || process.platform !== 'win32') return;
  const exePath = getBridgeExePath();
  if (!exePath) return;

  try {
    bridgeProcess = spawn(exePath, [], {
      cwd: path.dirname(exePath),
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    bridgeProcess.stdout.setEncoding('utf8');
    bridgeProcess.stdout.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('{')) continue;
        try {
          latestSnapshot = JSON.parse(trimmed);
        } catch {
          // ignore partial json
        }
      }
    });

    bridgeProcess.on('exit', () => {
      bridgeProcess = null;
    });

    bridgeProcess.on('error', () => {
      bridgeProcess = null;
    });
  } catch {
    bridgeProcess = null;
  }
}

function stopSensorBridge() {
  if (bridgeProcess) {
    try {
      bridgeProcess.kill();
    } catch {
      // ignore
    }
    bridgeProcess = null;
  }
}

function getLatestSensors() {
  return latestSnapshot;
}

if (app) {
  app.on('before-quit', stopSensorBridge);
}

module.exports = {
  startSensorBridge,
  stopSensorBridge,
  getLatestSensors,
};
