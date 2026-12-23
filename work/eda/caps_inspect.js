const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const d of ['C5','C6','C7','C8']) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) continue;
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  const ps = pins.map(p => { const o = {}; for (const k of ['PinNumber','PinName','X','Y','Rotation','PinLength']) { try { const f = p['getState_'+k]; if (typeof f === 'function') o[k] = f.call(p); } catch(e) {} } return o; });
  out.push({ d, x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(), mirror: c.getState_Mirror(), pins: ps });
}
return out;
