drc({ trackWidthMm: 0.25, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.3, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" }, { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1" }, { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2" }, { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
powerNet("24V_P", { maxCurrentA: 1.4, maxTempRiseC: 10, maxTrackWidthMm: 1.5, priority: "high" });
powerNet("5V", { maxCurrentA: 1.4, maxTempRiseC: 10, maxTrackWidthMm: 1.5, priority: "high" });
powerNet("3V3", { maxCurrentA: 1, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "high" });
powerNet("6V", { maxCurrentA: 0.2, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "high" });
powerNet("EXC_5V", { maxCurrentA: 0.1, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "critical" });
signalNet("VREF", { priority: "critical" });
onlyNets("24V_P","5V","3V3","6V","EXC_5V","VREF");
runAll();
