drc({ trackWidthMm: 0.25, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1" },
  { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
plane({ net: "GND", layers: ["INNER_1"], region: board(), stitching: { gridMm: 5, via: { diameterMm: 0.61, drillMm: 0.31 } } });
plane({ net: "24V_P", layers: ["INNER_2"], region: board(), zone: { clearanceMm: 0.3 }, stitching: { gridMm: 8, via: { diameterMm: 0.61, drillMm: 0.31 } } });
powerNet("GND", { maxCurrentA: 5 });
onlyNets("GND");
runAll();
