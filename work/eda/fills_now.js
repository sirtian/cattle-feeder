const pours = await eda.pcb_PrimitivePour.getAll('GND');
const out = [];
for (const p of pours) {
  if (p.getState_Layer() !== 15) continue;
  const cr = await p.getCopperRegion();
  const fills = cr.getState_PourFills() || [];
  out.push({ pour: p.getState_PourName && p.getState_PourName(), fills: fills.map(f => f.path.getSource()) });
}
return out;
