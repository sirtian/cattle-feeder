const dx = -190, dy = -310;
const out = { moved: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
for (const id of ['1817e788e2f140af','ae58c8cb2408483b']) {
  const c = comps.find(x => x.getState_PrimitiveId() === id);
  if (!c) { out.moved.push({id, err:'not found'}); continue; }
  c.setState_X(c.getState_X() + dx);
  c.setState_Y(c.getState_Y() + dy);
  try { const d = c.done(); if (d && d.then) await d; } catch(e) { out.moved.push({id, err:String(e)}); continue; }
  out.moved.push({id, x:c.getState_X(), y:c.getState_Y()});
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const id of ['5cad68d3337a4703','e7093cb2a0994290']) {
  const w = wires.find(x => x.getState_PrimitiveId() === id);
  if (!w) { out.moved.push({id, err:'wire not found'}); continue; }
  const ln = w.getState_Line();
  const nl = [];
  for (let i = 0; i < ln.length; i += 2) { nl.push(ln[i] + dx, ln[i+1] + dy); }
  w.setState_Line(nl);
  try { const d = w.done(); if (d && d.then) await d; } catch(e) { out.moved.push({id, err:String(e)}); continue; }
  out.moved.push({id, line:nl});
}
// attrs still with X nullable or >1150
const attrs = await eda.sch_PrimitiveAttribute.getAll();
out.attrsOob = [];
for (const a of attrs) {
  const pid = a.getState_ParentPrimitiveId ? String(a.getState_ParentPrimitiveId() || '') : '';
  const x = a.getState_X();
  if (x != null && (x > 1150 || (pid.startsWith('5cad68d3337a4703') || pid.startsWith('e7093cb2a0994290')))) {
    out.attrsOob.push({ id: a.getState_PrimitiveId(), parent: pid, key: a.getState_Key(), val: a.getState_Value(), x, y: a.getState_Y() });
  }
}
return out;
