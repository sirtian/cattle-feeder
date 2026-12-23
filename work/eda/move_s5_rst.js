const out = {};
const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_PrimitiveId() === '2b3f6b24425e430e');
if (c) {
  const dx = 1055 - c.getState_X();
  c.setState_X(1055); c.setState_Y(560);
  const d = c.done(); if (d && d.then) await d;
  const wires = await eda.sch_PrimitiveWire.getAll();
  const w = wires.find(x => x.getState_PrimitiveId() === 'c8315f461d9c47f8');
  if (w) {
    const ln = w.getState_Line();
    const nl = [];
    for (let i = 0; i < ln.length; i += 2) nl.push(ln[i] + dx, ln[i+1]);
    w.setState_Line(nl);
    const dw = w.done(); if (dw && dw.then) await dw;
    out.wire = nl;
  }
  out.x = c.getState_X(); out.y = c.getState_Y(); out.dx = dx;
}
return out;
