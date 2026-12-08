const pours = await eda.pcb_PrimitivePour.getAll('GND');
const p = pours[0];
const cr = await p.getCopperRegion();
const out = { type: cr && cr.constructor && cr.constructor.name };
if (cr) {
  out.methods = Object.getOwnPropertyNames(Object.getPrototypeOf(cr)).slice(0, 40);
  let src = null;
  try { src = cr.getSource ? cr.getSource() : (cr.getPoints ? cr.getPoints() : null); } catch (e) { out.srcErr = String(e); }
  if (src) { out.srcLen = src.length; out.srcHead = src.slice(0, 40); out.srcTail = src.slice(-10); }
}
return out;
