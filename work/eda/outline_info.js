const polys = await eda.pcb_PrimitivePolyline.getAll();
const out = [];
for (const p of polys) {
  const layer = p.getState_Layer();
  const o = { id: p.getState_PrimitiveId(), layer, w: p.getState_Width && p.getState_Width() };
  try { o.points = p.getState_Points(); } catch (e) { o.points = 'ERR'; }
  out.push(o);
}
return out.slice(0, 6);
