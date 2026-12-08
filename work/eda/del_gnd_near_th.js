const comps = await eda.pcb_PrimitiveComponent.getAll();
const th = [];
for (const c of comps) {
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  for (const p of ps) {
    const layer = p.getState_Layer ? p.getState_Layer() : null;
    if (layer === 12 || String(c.getState_Designator()).startsWith('J')) th.push({ x: p.getState_X(), y: p.getState_Y() });
  }
}
const vias = await eda.pcb_PrimitiveVia.getAll();
const dv = [];
for (const v of vias) {
  if (v.getState_Net() !== 'GND' && v.getState_Net() !== '24V_P') continue;
  const x = v.getState_X(), y = v.getState_Y();
  for (const q of th) { if (Math.hypot(x - q.x, y - q.y) < 160) { dv.push(v.getState_PrimitiveId()); break; } }
}
await eda.pcb_PrimitiveVia.delete(dv);
return { thPads: th.length, deleted: dv.length };
