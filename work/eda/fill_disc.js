const pours = await eda.pcb_PrimitivePour.getAll('GND');
const out = [];
for (const p of pours) {
  const cr = await p.getCopperRegion();
  const fills = cr.getState_PourFills() || [];
  for (const f of fills) {
    const o = { pour: p.getState_PourName && p.getState_PourName(), layer: p.getState_Layer() };
    try { o.disc = f.path.discretize ? f.path.discretize() : null; } catch (e) { o.err = String(e); }
    out.push(o);
  }
}
return { n: out.length, sample: out.slice(0, 3), meta: out.map(o => ({ pour: o.pour, layer: o.layer, type: typeof o.disc, len: o.disc && o.disc.length })) };
