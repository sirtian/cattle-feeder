const comps = await eda.sch_PrimitiveComponent.getAll();
const u1 = comps.find(c => c.getState_Designator() === 'U1');
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(u1.getState_PrimitiveId());
const out = { keys: Object.getOwnPropertyNames(Object.getPrototypeOf(pins[0])).filter(k => k.startsWith('getState_')), pins: [] };
for (const p of pins) {
  let o = {};
  for (const k of ['PinNumber','PinName','X','Y','Net','Rotation','PinLength']) {
    try { const f = p['getState_' + k]; if (typeof f === 'function') o[k] = f.call(p); } catch (e) {}
  }
  out.pins.push(o);
}
out.near = [];
for (const c of comps) {
  if (c.getState_Designator() === 'U1') continue;
  const dx = c.getState_X() - u1.getState_X(), dy = c.getState_Y() - u1.getState_Y();
  if (Math.abs(dx) < 400 && Math.abs(dy) < 300) out.near.push({ d: c.getState_Designator(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation() });
}
out.u1 = { x: u1.getState_X(), y: u1.getState_Y() };
return out;
