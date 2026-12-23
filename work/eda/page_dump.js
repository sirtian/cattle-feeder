const out = { comps: [], wires: [], attrs: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
for (const c of comps) {
  const o = { id: c.getState_PrimitiveId(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation() };
  for (const k of ['Designator','ComponentType','Name','Net','Component','OtherProperty','BoundingBox','Symbol']) {
    const f = c['getState_' + k];
    if (typeof f === 'function') {
      try { let v = f.call(c); if (v !== undefined) o[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0,200) : v; } catch(e) {}
    }
  }
  out.comps.push(o);
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  const o = { id: w.getState_PrimitiveId() };
  try { o.line = w.getState_Line(); } catch(e) {}
  try { o.net = w.getState_Net(); } catch(e) {}
  out.wires.push(o);
}
let attrs = [];
try { attrs = await eda.sch_PrimitiveAttribute.getAll(); } catch(e) {}
for (const a of attrs) {
  const o = { id: a.getState_PrimitiveId() };
  for (const k of ['Key','Value','X','Y','ParentId','Owner','Rotation']) {
    const f = a['getState_' + k];
    if (typeof f === 'function') { try { o[k] = f.call(a); } catch(e) {} }
  }
  out.attrs.push(o);
}
return out;
