const lines = await eda.pcb_PrimitiveLine.getAll();
const out = { INNER_1: {}, INNER_2: {}, total: {} };
for (const t of lines) {
  const layer = t.getState_Layer();
  const net = t.getState_Net();
  if (layer !== 15 && layer !== 16) continue;
  const key = layer === 15 ? 'INNER_1' : 'INNER_2';
  out[key][net] = (out[key][net] || 0) + 1;
  out.total[net] = (out.total[net] || 0) + 1;
}
return out;
