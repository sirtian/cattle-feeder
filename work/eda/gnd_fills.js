const pours = await eda.pcb_PrimitivePour.getAll('GND');
const p = pours[0];
const cr = await p.getCopperRegion();
let fills = null;
try { fills = cr.getState_PourFills(); } catch (e) { return { err: String(e) }; }
if (!fills) return { fills: null };
const list = Array.isArray(fills) ? fills : [fills];
const out = [];
for (const f of list.slice(0, 5)) {
  const o = { type: f && f.constructor && f.constructor.name };
  if (f) {
    o.methods = Object.getOwnPropertyNames(Object.getPrototypeOf(f)).slice(0, 30);
    for (const k of ['Net','Layer','Points','Polygon']) {
      try { const fn = f['getState_' + k]; if (typeof fn === 'function') { const v = fn.call(f); o[k] = (typeof v === 'object') ? JSON.stringify(v).slice(0, 200) : v; } } catch (e) {}
    }
  }
  out.push(o);
}
return { n: list.length, sample: out };
