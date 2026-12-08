const tracks = await eda.pcb_PrimitiveLine.getAll();
const vias = await eda.pcb_PrimitiveVia.getAll();
const polys = await eda.pcb_PrimitivePolyline.getAll();
const outl = polys.filter(p => p.getState_Layer() === 11);
let bbox = null;
if (outl.length) {
  const src = outl[0].getState_Polygon().getSource();
  const xs = [], ys = [];
  for (let i = 0; i < src.length; i++) { if (typeof src[i] === 'number') (i % 2 === 0 ? xs : ys).push(src[i]); }
  bbox = { wMm: (Math.max(...xs) - Math.min(...xs)) * 0.0254, hMm: (Math.max(...ys) - Math.min(...ys)) * 0.0254 };
}
const comps = await eda.pcb_PrimitiveComponent.getAll();
return { tracks: tracks.length, vias: vias.length, comps: comps.length, bbox };
