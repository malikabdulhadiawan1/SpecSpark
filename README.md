# ✨ SpecSpark — Modern PC Specs, HWID, Drive Health & Live Sensors

> **Ditch outdated, cluttered hardware tools.** SpecSpark brings together the essential power of **HWiNFO64**, **CPU-Z**, **GPU-Z**, and **CrystalDiskInfo** into one bright, colorful, and genuinely intuitive Windows desktop app.

**Made by [Uppercase.space](mailto:uppercase.space@gmail.com) with ❤️ · 🇵🇰 Product of Pakistan**

---

## 🌟 Why SpecSpark?

Most PC spec checkers either feel stuck in 2008 (like Speccy) or throw 200 raw sensor rows in your face the second you open them. **SpecSpark** is designed with **progressive disclosure**:
- **Clean upfront overview:** See your PC's health, live CPU/RAM gauges, temperatures, HWID, and drive status at a glance.
- **Deep dive only when you want it:** Click any hardware card to inspect RAM sticks, motherboard & BIOS, GPU hotspot & fan RPM, SMART drive health, or live Min/Now/Max sensor sparklines.
- **100% Local & Private:** Zero telemetry, zero tracking, zero ads. Your HWID and specs never leave your computer.

---

## 🚀 Features

- **✨ Overview Dashboard** — Clean summary cards with animated ring gauges, system health status, live uptime, and **1-click Copy HWID**.
- **🔥 CPU & Board** — Live CPU utilization sparkline, real-time clock speed, core/thread count, Motherboard & BIOS version, plus an expandable technical drawer (socket, stepping, cache, per-thread live activity).
- **🎮 Graphics (GPU & Displays)** — Automatically prioritizes dedicated GPUs over virtual display adapters, showing VRAM, driver version, live GPU temperature & hotspot, fan RPM/%, and connected monitor resolutions & refresh rates.
- **⚡ Memory (RAM)** — Live memory usage ring & sparkline plus visual cards for each installed physical RAM stick (capacity, DDR type, MHz speed, manufacturer, form factor).
- **💾 Drives & SMART Health** — CrystalDiskInfo-inspired health cards for NVMe/SATA/HDD drives with Healthy badges, live drive temperatures, remaining life %, power-on hours, and local partition usage bars.
- **📈 Live Sensors** — Real-time updating sparklines (every 2s) with **Min / Now / Max** tracking for CPU, RAM, GPU, Motherboard temperatures, Cooling Fans, and Drives — powered by a bundled invisible **LibreHardwareMonitor** sidecar.
- **📋 1-Click Copy Full PC Specs** — Copies a clean, well-formatted report of your entire PC to your clipboard (perfect for Discord, Reddit, tech support, or PC listings).
- **🌓 Light Mode & Dark Mode** — Switch seamlessly between bright airy Light Mode and vibrant Dark Mode.

---

## 📥 Option 1: Download Windows Installer (Recommended — Instant Launch)

1. Go to the [**Releases**](https://github.com/malikabdulhadiawan1/SpecSpark/releases) tab of this repository.
2. Download **`SpecSpark-Setup.exe`** and run the installer.
3. Launch **SpecSpark** anytime from your **Desktop icon** or **Start Menu**!
   - *Note:* Windows will ask for Administrator permission (UAC) once so the bundled LibreHardwareMonitor engine can read live CPU, GPU, Motherboard, Fan, and Drive temperatures.
   - *SmartScreen:* Since this is an indie open-source build without a paid signing certificate, click **More info → Run anyway** on the first launch.

---

## 🛠️ Option 2: Clone & Run from Source

### Prerequisites
- Windows 10 / 11 (64-bit)
- [Node.js](https://nodejs.org/) (v20+)

### Run in Development / Local Mode
```powershell
git clone https://github.com/malikabdulhadiawan1/SpecSpark.git
cd SpecSpark
npm install
npm start
```

### Build Your Own Portable `.exe`
```powershell
npm run dist:portable
```
Your standalone executable will be generated at `release/SpecSpark-Portable.exe`.

---

## 🧱 Tech Stack

- **Desktop Shell:** Electron
- **UI & Styling:** React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Hardware Telemetry:** `systeminformation` + custom headless C# sidecar (`SensorBridge.exe`) powered by [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor)

---

## 🔒 Privacy Policy

SpecSpark runs **100% locally** on your machine. It does not collect, transmit, store, or sell your HWID, hardware serial numbers, specs, or usage analytics.

---

## ☕ Support & Contact

- **Support / Feedback:** [uppercase.space@gmail.com](mailto:uppercase.space@gmail.com)
- **Buy me a Coffee (Crypto — BEP20 / BSC):**
  ```text
  0xd4B5A048a9929F44E98D9FCc7920F314ED60e86b
  ```

Made with ❤️ by **Uppercase.space** · 🇵🇰 **Product of Pakistan**
