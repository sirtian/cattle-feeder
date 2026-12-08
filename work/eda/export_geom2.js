const tracks = (await eda.pcb_PrimitiveLine.getAll()).map(l => ({
  net: l.getState_Net(), layer: l.getState_Layer(),
  x1: l.getState_StartX(), y1: l.getState_StartY(),
  x2: l.getState_EndX(), y2: l.getState_EndY(),
  w: l.getState_LineWidth(), id: l.getState_PrimitiveId()
}));
const vias = (await eda.pcb_PrimitiveVia.getAll()).map(v => ({
  net: v.getState_Net(), x: v.getState_X(), y: v.getState_Y(),
  d: v.getState_Diameter ? v.getState_Diameter() : null, id: v.getState_PrimitiveId()
}));
const comps = await eda.pcb_PrimitiveComponent.getAll();
const pads = [];
for (const c of comps) {
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  for (const p of ps) {
    const sh = p.getState_Pad ? p.getState_Pad() : null;
    pads.push({ net: p.getState_Net(), x: p.getState_X(), y: p.getState_Y(),
      comp: c.getState_Designator(),
      num: String(p.getState_Number ? p.getState_Number() : p.getState_PadNumber()),
      rot: p.getState_Rotation ? p.getState_Rotation() : 0,
      layer: p.getState_Layer ? p.getState_Layer() : null,
      shape: sh, id: p.getState_PrimitiveId() });
  }
}
return { tracks, vias, pads };
