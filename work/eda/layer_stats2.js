const lines = await eda.pcb_PrimitiveLine.getAll();
const byLayer = {};
for (const t of lines) {
  const layer = t.getState_Layer();
  const net = t.getState_Net();
  byLayer[layer] = byLayer[layer] || { total: 0, nonPower: 0, nets: [] };
  byLayer[layer].total++;
  if (net !== 'GND' && net !== '24V_P') { byLayer[layer].nonPower++; if (byLayer[layer].nets.length < 40 && !byLayer[layer].nets.includes(net)) byLayer[layer].nets.push(net); }
}
return byLayer;
