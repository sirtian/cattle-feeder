const polys = await eda.pcb_PrimitivePolyline.getAll();
const p = polys[0];
const keys = [];
for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(p))) {
  if (k.startsWith('getState_')) keys.push(k);
}
let poly = null;
try { poly = await p.getState_Polygon(); } catch (e) {}
let pts = null;
try { pts = poly && poly.getPoints ? poly.getPoints() : null; } catch (e) {}
return { keys, pts, polyType: poly && poly.constructor && poly.constructor.name };
