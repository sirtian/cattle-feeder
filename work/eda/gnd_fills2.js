const pours = await eda.pcb_PrimitivePour.getAll('GND');
const p = pours[0];
const cr = await p.getCopperRegion();
const fills = cr.getState_PourFills();
const out = fills.map(f => {
  const o = { keys: Object.keys(f).slice(0, 30) };
  for (const k of Object.keys(f)) {
    const v = f[k];
    if (typeof v === 'string') o[k] = v.length > 120 ? v.slice(0, 120) + '...' : v;
    else if (typeof v === 'number' || typeof v === 'boolean') o[k] = v;
    else if (Array.isArray(v)) o[k] = { arr: v.length, head: JSON.stringify(v.slice(0, 8)) };
    else if (v && typeof v === 'object') o[k] = { obj: true };
  }
  return o;
});
return out;
