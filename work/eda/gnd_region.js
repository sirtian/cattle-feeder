const pours = await eda.pcb_PrimitivePour.getAll('GND');
const p = pours[0];
const cr = p.getCopperRegion();
const out = { type: cr && cr.constructor && cr.constructor.name, methods: [] };
if (cr) {
  const names = Object.getOwnPropertyNames(Object.getPrototypeOf(cr));
  out.methods = names.filter(n => /get|to|point|source|poly/i.test(n));
  let src = null;
  try { src = cr.getSource ? cr.getSource() : null; } catch (e) { out.srcErr = String(e); }
  if (src) out.src = src;
  try { out.area = cr.getArea ? cr.getArea() : null; } catch (e) {}
}
return out;
