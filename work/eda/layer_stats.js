const lines = await eda.pcb_PrimitiveLine.getAll();
const byLayer = {};
for (const t of lines) {
  const layer = t.getState_Layer();
  const net = t.getState_Net();
  byLayer[layer] = byLayer[layer] || { total: 0, nets: {} };
  byLayer[layer].total++;
  byLayer[layer].nets[net] = (byLayer[layer].nets[net] || 0) + 1;
}
return byLayer;
