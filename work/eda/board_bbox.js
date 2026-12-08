const polys = await eda.pcb_PrimitivePolyline.getAll();
const outl = polys.filter(p => p.getState_Layer() === 11);
const src = outl[0].getState_Polygon().getSource();
const xs=[]; const ys=[]; let idx=0;
for (const v of src) { if (typeof v === 'number') { if (idx%2===0) xs.push(v); else ys.push(v); idx++; } }
return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), n: src.length };
