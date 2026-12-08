const polys = await eda.pcb_PrimitivePolyline.getAll();
const p = polys[0];
const poly = p.getState_Polygon();
const proto = Object.getPrototypeOf(poly);
const names = Object.getOwnPropertyNames(proto);
const out = { names };
for (const n of names) {
  if (/get|to|point|array/i.test(n) && typeof poly[n] === 'function') {
    try { out[n] = JSON.stringify(poly[n]()).slice(0, 300); } catch (e) { out[n] = 'ERR'; }
  }
}
return out;
