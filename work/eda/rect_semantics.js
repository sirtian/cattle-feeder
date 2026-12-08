const poly = eda.pcb_MathPolygon.createPolygon(['R', 1000, 2000, 400, 200, 0, 0]);
const p = await eda.pcb_PrimitivePour.create('GND', 1, poly);
let bbox = null;
if (p) {
  await p.rebuildCopperRegion();
  const cr = await p.getCopperRegion();
  const fills = cr.getState_PourFills() || [];
  if (fills.length) {
    const src = fills[0].path.getSource();
    const nums = [];
    (function walk(a){ for (const v of a) { if (typeof v === 'number') nums.push(v); else if (Array.isArray(v)) walk(v); } })(src);
    const xs = nums.filter((_,i)=>i%2===0), ys = nums.filter((_,i)=>i%2===1);
    bbox = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  await eda.pcb_PrimitivePour.delete(p.getState_PrimitiveId());
}
return bbox;
