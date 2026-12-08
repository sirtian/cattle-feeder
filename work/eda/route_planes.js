drc({ trackWidthMm: 0.2, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
plane({ net: "GND", layers: ["INNER_1"], region: board(), stitching: { gridMm: 5, via: { diameterMm: 0.61, drillMm: 0.31 } } });
plane({ net: "24V_P", layers: ["INNER_2"], region: board(), zone: { clearanceMm: 0.3 }, stitching: { gridMm: 8, via: { diameterMm: 0.61, drillMm: 0.31 } } });
powerNet("5V", { maxCurrentA: 1.4, maxTempRiseC: 10, maxTrackWidthMm: 1.5, priority: "high" });
powerNet("3V3", { maxCurrentA: 1, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "high" });
powerNet("6V", { maxCurrentA: 0.2, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "high" });
powerNet("EXC_5V", { maxCurrentA: 0.1, maxTempRiseC: 10, maxTrackWidthMm: 1, priority: "critical" });
signalNet("VREF", { priority: "critical" });
ignoreNets("GND", "24V_P");
runAll();
