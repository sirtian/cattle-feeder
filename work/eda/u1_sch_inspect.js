const comps = await eda.sch_PrimitiveComponent.getAll();
const u1 = comps.find(c => c.getState_Designator() === 'U1');
const out = { u1: { x: u1.getState_X(), y: u1.getState_Y(), rot: u1.getState_Rotation(), mirror: u1.getState_Mirror(), id: u1.getState_PrimitiveId() }, pins: [], near: [] };
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(u1.getState_PrimitiveId());
for (const p of pins) {
  out.pins.push({ num: String(p.getState_Number ? p.getState_Number() : p.getState_PadNumber()), x: p.getState_X(), y: p.getState_Y(), net: p.getState_Net ? p.getState_Net() : null, name: p.getState_Name ? p.getState_Name() : null });
}
for (const c of comps) {
  if (c.getState_Designator() === 'U1') continue;
  const dx = c.getState_X() - u1.getState_X(), dy = c.getState_Y() - u1.getState_Y();
  if (Math.abs(dx) < 400 && Math.abs(dy) < 300) out.near.push({ d: c.getState_Designator(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation() });
}
return out;
