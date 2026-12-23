const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const d = c.getState_Designator();
  if (d && d !== '') continue;
  const o = { x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(), type: null, comp: null, name: null, net: null, pins: [] };
  try { o.type = c.getState_ComponentType(); } catch(e) {}
  try { let v = c.getState_Component(); o.comp = (v && typeof v === 'object') ? (v.name || JSON.stringify(v).slice(0,80)) : String(v).slice(0,80); } catch(e) {}
  try { o.name = c.getState_Name(); } catch(e) {}
  try { o.net = c.getState_Net(); } catch(e) {}
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  o.pins = ps.map(p => ({ n: p.getState_PinNumber ? p.getState_PinNumber() : '?', x: p.getState_X(), y: p.getState_Y() }));
  out.push(o);
}
return out;
