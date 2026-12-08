const comps = await eda.pcb_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const o = { d: c.getState_Designator(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation?c.getState_Rotation():0, layer: c.getState_Layer?c.getState_Layer():1 };
  try { const s = c.getState_Component(); o.comp = s; } catch(e) { o.comp = null; }
  try { const s = c.getState_Footprint(); o.fp = s; } catch(e) { o.fp = null; }
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  o.pads = ps.map(p => ({ net: p.getState_Net(), x: p.getState_X(), y: p.getState_Y(), shape: p.getState_Pad?p.getState_Pad():null, rot: p.getState_Rotation?p.getState_Rotation():0, layer: p.getState_Layer?p.getState_Layer():null }));
  out.push(o);
}
return out;
