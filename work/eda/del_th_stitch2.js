const comps = await eda.pcb_PrimitiveComponent.getAll();
const th = [];
for (const c of comps) {
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  for (const p of ps) { if (p.getState_Layer && p.getState_Layer() === 12) th.push({ x: p.getState_X(), y: p.getState_Y() }); }
}
const vias = await eda.pcb_PrimitiveVia.getAll();
const dv = []; const pts = [];
for (const v of vias) {
  if (v.getState_Net() !== 'GND' && v.getState_Net() !== '24V_P') continue;
  const x = v.getState_X(), y = v.getState_Y();
  for (const q of th) { if (Math.hypot(x - q.x, y - q.y) < 160) { dv.push(v.getState_PrimitiveId()); pts.push([x, y]); break; } }
}
await eda.pcb_PrimitiveVia.delete(dv);
const lines = await eda.pcb_PrimitiveLine.getAll();
const dl = [];
for (const l of lines) {
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  for (const p of pts) {
    const e1 = Math.hypot(x1-p[0], y1-p[1]) < 2, e2 = Math.hypot(x2-p[0], y2-p[1]) < 2;
    if (e1 || e2) { dl.push(l.getState_PrimitiveId()); break; }
  }
}
await eda.pcb_PrimitiveLine.delete(dl);
return { th: th.length, vias: dv.length, tracks: dl.length };
