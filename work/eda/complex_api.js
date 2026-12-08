const keys = Object.keys(eda).filter(k => /Math|Polygon|Complex/i.test(k));
const out = { keys };
if (eda.pcb_MathComplexPolygon) out.methods = Object.getOwnPropertyNames(eda.pcb_MathComplexPolygon);
return out;
