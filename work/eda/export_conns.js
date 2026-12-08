const comps = await eda.pcb_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const d = c.getState_Designator();
  if (!/^J/.test(d)) continue;
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  const pads = [];
  for (const p of ps) {
    pads.push({ num: String(p.getState_Number ? p.getState_Number() : p.getState_PadNumber()),
      x: p.getState_X(), y: p.getState_Y(), net: p.getState_Net(),
      shape: p.getState_Pad ? p.getState_Pad() : null,
      layer: p.getState_Layer ? p.getState_Layer() : null });
  }
  out.push({ d, x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation ? c.getState_Rotation() : 0,
    id: c.getState_PrimitiveId(), fp: (c.getState_Footprint()||''), pads });
}
return out;
