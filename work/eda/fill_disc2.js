const pours = await eda.pcb_PrimitivePour.getAll('GND');
const p = pours[0];
const cr = await p.getCopperRegion();
const f = (cr.getState_PourFills() || [])[0];
const d = f.path.discretize();
const o = { type: d && d.constructor && d.constructor.name, keys: d && Object.keys(d).slice(0, 10) };
if (d) {
  for (const k of Object.keys(d)) {
    const v = d[k];
    if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') o[k] = v;
    else if (Array.isArray(v)) o[k] = { n: v.length, head: JSON.stringify(v.slice(0, 6)) };
    else if (v && typeof v === 'object') o[k] = { objKeys: Object.keys(v).slice(0, 6) };
  }
  o.proto = Object.getOwnPropertyNames(Object.getPrototypeOf(d)).slice(0, 15);
}
return o;
