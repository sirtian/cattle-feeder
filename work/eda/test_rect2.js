const out = {};
const poly = eda.pcb_MathPolygon.createPolygon(['R', -6732, -4370, 13464, 8740, 0, 0]);
out.polyOk = !!poly;
let p = null;
try { p = await eda.pcb_PrimitivePour.create('GND', 1, poly); out.created = !!p; } catch (e) { out.createErr = String(e).slice(0,120); }
if (p) {
  try { await p.rebuildCopperRegion(); } catch (e) { out.rebErr = String(e).slice(0,120); }
  try {
    const cr = await p.getCopperRegion();
    const fills = cr && cr.getState_PourFills ? cr.getState_PourFills() : [];
    out.fillCount = fills ? fills.length : null;
    if (fills && fills.length) {
      const nums=[]; (function walk(a){for(const v of a){if(typeof v==='number')nums.push(v);else if(Array.isArray(v))walk(v);}})(fills[0].path.getSource());
      const xs=nums.filter((_,i)=>i%2===0), ys=nums.filter((_,i)=>i%2===1);
      out.bbox={x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)};
    }
  } catch (e) { out.readErr = String(e).slice(0,120); }
  try { await eda.pcb_PrimitivePour.delete(p.getState_PrimitiveId()); } catch (e) {}
}
return out;
