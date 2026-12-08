drc({ trackWidthMm: 0.2, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1" },
  { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
const nets = ["BMS_TX","BMS_RX","RST_SC","CLK_SC","I2C_SCL","I2C_SDA","CHG_RX","CHG_TX","3V3"];
clearRouting({ nets, items: ["tracks","vias"] });
clearRouting({ nets: ["GND","24V_P"], items: ["zones"] });
signalNet("BMS_TX", { priority: "critical" });
signalNet("BMS_RX", { priority: "critical" });
signalNet("RST_SC", { priority: "critical" });
signalNet("CLK_SC", { priority: "critical" });
powerNet("3V3", { maxCurrentA: 1, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "high" });
onlyNets(...nets);
runAll();
