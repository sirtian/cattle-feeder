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
const nets = ["SD_CS","SPI_MOSI","SPI_MISO","SPI_SCK","3V3"];
clearRouting({ nets: nets, items: ["tracks","vias"] });
powerNet("3V3", { maxCurrentA: 1.5 });
for (const n of ["SD_CS","SPI_MOSI","SPI_MISO","SPI_SCK"]) signalNet(n, { priority: "high" });
ignoreNets("GND","24V_P");
onlyNets(...nets);
runAll();
