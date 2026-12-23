const ws = await eda.sch_PrimitiveWire.getAll();
const out = [];
for (const w of ws) {
  let line = null, net = null;
  try { line = w.getState_Line(); } catch (e) {}
  try { net = w.getState_Net(); } catch (e) {}
  if (!line) continue;
  const xs = line.filter((_, i) => i % 2 === 0), ys = line.filter((_, i) => i % 2 === 1);
  if (Math.min(...xs) < 600 && Math.max(...xs) > 450 && Math.min(...ys) < 560 && Math.max(...ys) > 380) {
    out.push({ id: w.getState_PrimitiveId(), net, line });
  }
}
// pins of U1 and C102
const comps = await eda.sch_PrimitiveComponent.getAll();
const pinsOut = {};
for (const d of ['U1','C102']) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) continue;
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  pinsOut[d] = ps.map(p => ({ n: p.getState_PinNumber ? p.getState_PinNumber() : (p.getState_Number ? p.getState_Number() : '?'), net: p.getState_Net ? p.getState_Net() : null, x: p.getState_X(), y: p.getState_Y() }));
}
return { out, pinsOut };
