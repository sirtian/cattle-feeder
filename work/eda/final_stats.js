const tracks = await eda.pcb_PrimitiveLine.getAll();
const vias = await eda.pcb_PrimitiveVia.getAll();
const polys = await eda.pcb_PrimitivePolyline.getAll();
const outl = polys.filter(p => p.getState_Layer() === 11);
let w=null,h=null;
if (outl.length) {
  const src = outl[0].getState_Polygon().getSource();
  const xs=[]; const ys=[];
  let idx=0;
  for (const v of src) { if (typeof v === 'number') { if (idx%2===0) xs.push(v); else ys.push(v); idx++; } }
  if (xs.length) { w=(Math.max(...xs)-Math.min(...xs))*0.0254; h=(Math.max(...ys)-Math.min(...ys))*0.0254; }
}
const comps = await eda.pcb_PrimitiveComponent.getAll();
let inner=0;
for (const t of tracks) if (t.getState_Layer()===15 || t.getState_Layer()===16) inner++;
return { tracks: tracks.length, vias: vias.length, comps: comps.length, innerTracks: inner, w, h };
