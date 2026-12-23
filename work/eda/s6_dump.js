const out = { comps: [], wires: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
for (const c of comps) {
  const o = { id: c.getState_PrimitiveId(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation() };
  for (const k of ['Designator','ComponentType','Name','Net','Component']) {
    const f = c['getState_' + k];
    if (typeof f === 'function') { try { let v = f.call(c); if (v !== undefined) o[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0,120) : v; } catch(e) {} }
  }
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(o.id);
  o.pins = pins.map(p => ({ n: p.getState_PinNumber(), x: p.getState_X(), y: p.getState_Y() }));
  out.comps.push(o);
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  out.wires.push({ id: w.getState_PrimitiveId(), net: w.getState_Net(), line: w.getState_Line() });
}
return out;
