drc({ trackWidthMm: 0.2, minTrackWidthMm: 0.15, clearanceMm: 0.127, edgeClearanceMm: 0.4, via: { diameterMm: 0.61, drillMm: 0.31 } });
stack({ boardThicknessMm: 1.6, fallbackCopperThicknessOz: 1, layers: [
  { kind: "copper", name: "TOP" },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_1", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.9, relativePermittivity: 4.4 },
  { kind: "copper", name: "INNER_2", disableRouting: true },
  { kind: "dielectric", thicknessMm: 0.2, relativePermittivity: 4.4 },
  { kind: "copper", name: "BOTTOM" } ] });
const nets = ["SPI_MOSI","CHG_TX","RST_SC","BMS_RX","BMS_TX","CHG_RX","I2C_SCL","I2C_SDA","3V3","SD_CS","24V_SENSE","SPI_SCK","CLK_SC","AIN0"];
clearRouting({ nets: nets, items: ["tracks","vias"] });
powerNet("3V3", { maxCurrentA: 1.5 });
signalNet("AIN0", { priority: "critical" });
signalNet("SPI_SCK", { priority: "high" });
signalNet("SPI_MOSI", { priority: "high" });
signalNet("I2C_SCL", { priority: "high" });
signalNet("I2C_SDA", { priority: "high" });
for (const n of ["CHG_TX","CHG_RX","BMS_RX","BMS_TX","RST_SC","CLK_SC","SD_CS","24V_SENSE"]) signalNet(n, { priority: "normal" });
ignoreNets("GND","24V_P");
onlyNets(...nets);
runAll();
