const comps = await eda.sch_PrimitiveComponent.getAll();
const u1 = comps.find(c => c.getState_Designator() === 'U1');
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(u1.getState_PrimitiveId());
const out = [];
for (const p of pins) {
  let n = null, nc = null;
  try { n = p.getState_PinNumber(); } catch(e) {}
  try { nc = p.getState_NoConnected(); } catch(e) { nc = 'ERR:' + String(e).slice(0,40); }
  out.push({ n, nc });
}
return out;
