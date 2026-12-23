const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_PrimitiveId() === '1817e788e2f140af') || comps[0];
const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === '5cad68d3337a4703') || wires[0];
const attrs = await eda.sch_PrimitiveAttribute.getAll();
const a = attrs[0];
const meth = o => {
  const s = new Set();
  let p = o;
  while (p && p !== Object.prototype) { Object.getOwnPropertyNames(p).forEach(k => { try { if (typeof o[k] === 'function') s.add(k); } catch(e){} }); p = Object.getPrototypeOf(p); }
  return [...s].sort();
};
return { comp: meth(c), wire: meth(w), attr: meth(a) };
