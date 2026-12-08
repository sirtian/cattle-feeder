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
const nets = ["AIN0","AIN1","AIN2","AIN3","AIN0_F","AIN1_F","AIN2_F","AIN3_F","VREF","RST_ADC","BMS_RX","BMS_TX","CHG_RX","CHG_TX","CLK_SC","MCP_DI7"];
clearRouting({ nets: nets, items: ["tracks","vias"] });
for (const n of nets) signalNet(n, { priority: "high" });
ignoreNets("GND","24V_P");
onlyNets(...nets);
runAll();
