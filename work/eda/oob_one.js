const id = '2b3f6b24425e430e';
const out = { comp: null, wires: [], attrs: [], allComps: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
let c = comps.find(x => x.getState_PrimitiveId() === id);
if (c) {
  out.comp = { id, type: c.getState_ComponentType(), name: c.getState_Name(), net: c.getState_Net(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation() };
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  out.pins = pins.map(p => ({ x: p.getState_X(), y: p.getState_Y() }));
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  const ln = w.getState_Line() || [];
  out.wires.push({ id: w.getState_PrimitiveId(), net: w.getState_Net(), line: ln });
}
const attrs = await eda.sch_PrimitiveAttribute.getAll();
for (const a of attrs) {
  const pid = a.getState_ParentPrimitiveId ? String(a.getState_ParentPrimitiveId() || '') : '';
  if (pid.startsWith(id)) out.attrs.push({ id: a.getState_PrimitiveId(), key: a.getState_Key(), x: a.getState_X(), y: a.getState_Y() });
}
// nearby comps within 300
if (c) {
  for (const x of comps) {
    if (x.getState_PrimitiveId() === id || x.getState_ComponentType() === 'sheet') continue;
    if (Math.abs(x.getState_X() - c.getState_X()) < 350 && Math.abs(x.getState_Y() - c.getState_Y()) < 250)
      out.allComps.push({ id: x.getState_PrimitiveId(), d: x.getState_Designator() || x.getState_Name(), t: x.getState_ComponentType(), x: x.getState_X(), y: x.getState_Y(), rot: x.getState_Rotation() });
  }
}
return out;
