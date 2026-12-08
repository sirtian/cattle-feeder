const ps = await eda.pcb_PrimitivePour.getAll('GND');
const out = [];
for (const p of ps) {
  const name = p.getState_PourName && p.getState_PourName();
  if (p.getState_Layer() !== 1) continue;
  let src = null;
  try { src = p.getState_ComplexPolygon().getSource(); } catch (e) { src = String(e); }
  out.push({ name, src });
}
return out;
