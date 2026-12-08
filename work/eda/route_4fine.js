drc({ trackWidthMm: 0.15, minTrackWidthMm: 0.15, clearanceMm: 0.1, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
const nets = ["BMS_RX","BMS_TX","CLK_SC","RST_SC"];
clearRouting({ nets, items: ["tracks","vias"] });
for (const n of nets) signalNet(n, { priority: "critical" });
onlyNets(...nets);
runAll();
