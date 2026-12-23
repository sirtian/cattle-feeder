const out = { comps: [], wireNets: [], netportNets: [], netflagNets: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
for (const c of comps) {
  const t = c.getState_ComponentType();
  if (t === 'sheet') continue;
  const o = { id: c.getState_PrimitiveId(), t, d: c.getState_Designator ? c.getState_Designator() : '', name: c.getState_Name ? c.getState_Name() : '', net: c.getState_Net ? c.getState_Net() : '', x: c.getState_X(), y: c.getState_Y() };
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(o.id);
  o.pins = pins.map(p => ({ n: p.getState_PinNumber(), net: p.getState_Net ? p.getState_Net() : '' }));
  out.comps.push(o);
}
const wires = await eda.sch_PrimitiveWire.getAll();
const nets = {};
for (const w of wires) { const n = w.getState_Net(); nets[n] = (nets[n] || 0) + 1; }
out.wireNets = Object.keys(nets).sort();
const attrs = await eda.sch_PrimitiveAttribute.getAll();
out.attrKeys = [...new Set(attrs.map(a => a.getState_Key()))];
return out;
