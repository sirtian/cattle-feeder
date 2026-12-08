drc({ trackWidthMm: 0.2, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_3" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_4" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
const nets=["CHG_TX","CHG_RX","CHG_A","CHG_B","RS485_TX","RS485_RX","DRV_A","DRV_B","3V3"];
clearRouting({ nets: nets, items: ["tracks","vias"] });
for (const n of nets) signalNet(n, { priority: "high" });
powerNet("3V3",{maxCurrentA:1.5});
ignoreNets("GND","24V_P");
onlyNets(...nets);
runAll();
