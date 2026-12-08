drc({ trackWidthMm: 0.2, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
const blockers = ["BMS_RX","BMS_TX","CLK_SC","RST_SC","24V_SENSE","SD_CS","SPI_SCK","SPI_MOSI"];
clearRouting({ nets: blockers, items: ["tracks","vias"] });
for (const n of ["BMS_RX","BMS_TX","CLK_SC","RST_SC"]) signalNet(n, { priority: "critical" });
onlyNets("BMS_RX","BMS_TX","CLK_SC","RST_SC");
runAll();
