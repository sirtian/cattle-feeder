const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  for (const p of ps) {
    let n = null; try { n = p.getState_Net(); } catch(e) {}
    if (n === '$1N61' || n === '$1N71') out.push({ comp: c.getState_Designator(), cx: c.getState_X(), cy: c.getState_Y(), pin: p.getState_PinNumber(), x: p.getState_X(), y: p.getState_Y(), net: n });
  }
}
const ws = await eda.sch_PrimitiveWire.getAll();
const wout = [];
for (const w of ws) {
  const n = w.getState_Net();
  if (n === '$1N61' || n === '$1N71') wout.push({ id: w.getState_PrimitiveId(), net: n, line: w.getState_Line() });
}
return { pins: out, wires: wout };
