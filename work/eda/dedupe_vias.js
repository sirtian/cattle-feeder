const vias = await eda.pcb_PrimitiveVia.getAll();
const g = vias.filter(v => v.getState_Net() === 'GND' || v.getState_Net() === '24V_P');
const del = new Set();
for (let i = 0; i < g.length; i++) {
  if (del.has(g[i].getState_PrimitiveId())) continue;
  for (let j = i + 1; j < g.length; j++) {
    if (g[i].getState_Net() !== g[j].getState_Net()) continue;
    if (del.has(g[j].getState_PrimitiveId())) continue;
    if (Math.hypot(g[i].getState_X()-g[j].getState_X(), g[i].getState_Y()-g[j].getState_Y()) < 20) del.add(g[j].getState_PrimitiveId());
  }
}
await eda.pcb_PrimitiveVia.delete([...del]);
return { deleted: del.size, total: g.length };
