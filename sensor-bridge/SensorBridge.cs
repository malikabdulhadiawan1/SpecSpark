using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Security.Principal;
using System.Threading;
using System.Web.Script.Serialization;
using LibreHardwareMonitor.Hardware;

namespace SpecSparkBridge
{
    public class UpdateVisitor : IVisitor
    {
        public void VisitComputer(IComputer computer)
        {
            computer.Traverse(this);
        }

        public void VisitHardware(IHardware hardware)
        {
            hardware.Update();
            foreach (IHardware sub in hardware.SubHardware)
                sub.Accept(this);
        }

        public void VisitSensor(ISensor sensor) { }
        public void VisitParameter(IParameter parameter) { }
    }

    class Program
    {
        static bool IsAdministrator()
        {
            try
            {
                using (WindowsIdentity id = WindowsIdentity.GetCurrent())
                {
                    WindowsPrincipal p = new WindowsPrincipal(id);
                    return p.IsInRole(WindowsBuiltInRole.Administrator);
                }
            }
            catch
            {
                return false;
            }
        }

        static double? Round1(float? val)
        {
            if (!val.HasValue || float.IsNaN(val.Value) || float.IsInfinity(val.Value)) return null;
            return Math.Round(val.Value, 1);
        }

        static double? PickTemp(IEnumerable<ISensor> sensors, params string[] preferredNames)
        {
            var temps = sensors
                .Where(s => s.SensorType == SensorType.Temperature && s.Value.HasValue && s.Value.Value > 5 && s.Value.Value < 125)
                .ToList();

            foreach (var pref in preferredNames)
            {
                var hit = temps.FirstOrDefault(s => s.Name.IndexOf(pref, StringComparison.OrdinalIgnoreCase) >= 0);
                if (hit != null) return Round1(hit.Value);
            }
            return temps.Count > 0 ? Round1(temps[0].Value) : null;
        }

        static IEnumerable<ISensor> AllSensors(IHardware hw)
        {
            foreach (var s in hw.Sensors) yield return s;
            foreach (var sub in hw.SubHardware)
            {
                foreach (var s in AllSensors(sub)) yield return s;
            }
        }

        static Dictionary<string, object> ReadSnapshot(Computer computer, UpdateVisitor visitor, bool isAdmin)
        {
            computer.Accept(visitor);

            var result = new Dictionary<string, object>();
            result["isAdmin"] = isAdmin;
            result["timestamp"] = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

            Dictionary<string, object> cpuObj = null;
            var gpus = new List<Dictionary<string, object>>();
            var moboTemps = new List<Dictionary<string, object>>();
            var moboFans = new List<Dictionary<string, object>>();
            string moboName = null;
            var ramTemps = new List<Dictionary<string, object>>();
            var drives = new List<Dictionary<string, object>>();

            foreach (var hw in computer.Hardware)
            {
                var sensors = AllSensors(hw).ToList();

                if (hw.HardwareType == HardwareType.Cpu)
                {
                    var temp = PickTemp(sensors, "Core (Tctl/Tdie)", "CPU Package", "Package", "Tdie", "Tctl", "Core Average", "Core Max");
                    var loadSensor = sensors.FirstOrDefault(s => s.SensorType == SensorType.Load && s.Name.IndexOf("CPU Total", StringComparison.OrdinalIgnoreCase) >= 0)
                                     ?? sensors.FirstOrDefault(s => s.SensorType == SensorType.Load);
                    var powerSensor = sensors.FirstOrDefault(s => s.SensorType == SensorType.Power && s.Name.IndexOf("Package", StringComparison.OrdinalIgnoreCase) >= 0)
                                      ?? sensors.FirstOrDefault(s => s.SensorType == SensorType.Power);

                    cpuObj = new Dictionary<string, object>
                    {
                        { "name", hw.Name },
                        { "temp", temp },
                        { "load", Round1(loadSensor != null ? loadSensor.Value : null) },
                        { "power", Round1(powerSensor != null ? powerSensor.Value : null) }
                    };
                }
                else if (hw.HardwareType == HardwareType.GpuAmd || hw.HardwareType == HardwareType.GpuNvidia || hw.HardwareType == HardwareType.GpuIntel)
                {
                    var temp = PickTemp(sensors, "GPU Core", "Core", "Edge");
                    var hotspot = PickTemp(sensors, "Hot Spot", "Hotspot", "Junction");
                    var loadSensor = sensors.FirstOrDefault(s => s.SensorType == SensorType.Load && s.Name.IndexOf("GPU Core", StringComparison.OrdinalIgnoreCase) >= 0)
                                     ?? sensors.FirstOrDefault(s => s.SensorType == SensorType.Load);
                    var fanRpm = sensors.FirstOrDefault(s => s.SensorType == SensorType.Fan && s.Value.HasValue);
                    var fanPct = sensors.FirstOrDefault(s => s.SensorType == SensorType.Control && s.Value.HasValue);
                    var clockCore = sensors.FirstOrDefault(s => s.SensorType == SensorType.Clock && s.Name.IndexOf("Core", StringComparison.OrdinalIgnoreCase) >= 0);
                    var vramUsed = sensors.FirstOrDefault(s => s.SensorType == SensorType.SmallData && s.Name.IndexOf("Memory Used", StringComparison.OrdinalIgnoreCase) >= 0);
                    var vramTotal = sensors.FirstOrDefault(s => s.SensorType == SensorType.SmallData && s.Name.IndexOf("Memory Total", StringComparison.OrdinalIgnoreCase) >= 0);

                    gpus.Add(new Dictionary<string, object>
                    {
                        { "name", hw.Name },
                        { "temp", temp },
                        { "hotspot", hotspot },
                        { "load", Round1(loadSensor != null ? loadSensor.Value : null) },
                        { "fanRpm", fanRpm != null && fanRpm.Value.HasValue ? (int?)Math.Round(fanRpm.Value.Value) : null },
                        { "fanPercent", Round1(fanPct != null ? fanPct.Value : null) },
                        { "clockCore", clockCore != null && clockCore.Value.HasValue ? (int?)Math.Round(clockCore.Value.Value) : null },
                        { "vramUsed", vramUsed != null && vramUsed.Value.HasValue ? (int?)Math.Round(vramUsed.Value.Value) : null },
                        { "vramTotal", vramTotal != null && vramTotal.Value.HasValue ? (int?)Math.Round(vramTotal.Value.Value) : null }
                    });
                }
                else if (hw.HardwareType == HardwareType.Motherboard || hw.HardwareType == HardwareType.SuperIO || hw.HardwareType == HardwareType.EmbeddedController)
                {
                    if (moboName == null && hw.HardwareType == HardwareType.Motherboard)
                        moboName = hw.Name;

                    foreach (var s in sensors)
                    {
                        if (s.SensorType == SensorType.Temperature && s.Value.HasValue && s.Value.Value > 5 && s.Value.Value < 115)
                        {
                            if (moboTemps.Count < 8)
                            {
                                moboTemps.Add(new Dictionary<string, object>
                                {
                                    { "name", s.Name },
                                    { "value", Math.Round(s.Value.Value, 1) }
                                });
                            }
                        }
                        else if (s.SensorType == SensorType.Fan && s.Value.HasValue && s.Value.Value > 50 && s.Value.Value < 10000)
                        {
                            if (moboFans.Count < 8)
                            {
                                moboFans.Add(new Dictionary<string, object>
                                {
                                    { "name", s.Name },
                                    { "value", (int)Math.Round(s.Value.Value) }
                                });
                            }
                        }
                    }
                }
                else if (hw.HardwareType == HardwareType.Memory)
                {
                    foreach (var s in sensors)
                    {
                        if (s.SensorType == SensorType.Temperature && s.Value.HasValue && s.Value.Value > 5 && s.Value.Value < 110)
                        {
                            ramTemps.Add(new Dictionary<string, object>
                            {
                                { "name", s.Name },
                                { "value", Math.Round(s.Value.Value, 1) }
                            });
                        }
                    }
                }
                else if (hw.HardwareType == HardwareType.Storage)
                {
                    var temp = PickTemp(sensors, "Temperature", "Composite");
                    var life = sensors.FirstOrDefault(s => s.SensorType == SensorType.Level && s.Name.IndexOf("Remaining Life", StringComparison.OrdinalIgnoreCase) >= 0);

                    drives.Add(new Dictionary<string, object>
                    {
                        { "name", hw.Name },
                        { "temp", temp },
                        { "life", life != null && life.Value.HasValue ? (int?)Math.Round(life.Value.Value) : null }
                    });
                }
            }

            result["cpu"] = cpuObj;
            result["gpus"] = gpus;
            result["motherboard"] = new Dictionary<string, object>
            {
                { "name", moboName },
                { "temps", moboTemps },
                { "fans", moboFans }
            };
            result["memory"] = new Dictionary<string, object>
            {
                { "temps", ramTemps }
            };
            result["storage"] = drives;

            return result;
        }

        static void Main(string[] args)
        {
            Thread.CurrentThread.CurrentCulture = CultureInfo.InvariantCulture;
            bool once = args.Any(a => a.Equals("--once", StringComparison.OrdinalIgnoreCase));
            bool isAdmin = IsAdministrator();

            var computer = new Computer
            {
                IsCpuEnabled = true,
                IsGpuEnabled = true,
                IsMemoryEnabled = true,
                IsMotherboardEnabled = true,
                IsControllerEnabled = true,
                IsStorageEnabled = true
            };

            var serializer = new JavaScriptSerializer { MaxJsonLength = 4 * 1024 * 1024 };
            var visitor = new UpdateVisitor();

            try
            {
                computer.Open();

                if (once)
                {
                    var snap = ReadSnapshot(computer, visitor, isAdmin);
                    Console.WriteLine(serializer.Serialize(snap));
                    return;
                }

                // Loop: output initial reading immediately, then whenever parent sends a line or every 2s
                while (true)
                {
                    try
                    {
                        var snap = ReadSnapshot(computer, visitor, isAdmin);
                        Console.WriteLine(serializer.Serialize(snap));
                        Console.Out.Flush();
                    }
                    catch (Exception ex)
                    {
                        Console.Error.WriteLine(ex.Message);
                    }
                    Thread.Sleep(2000);
                }
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine("FATAL: " + ex.Message);
                Environment.ExitCode = 1;
            }
            finally
            {
                try { computer.Close(); } catch { }
            }
        }
    }
}
