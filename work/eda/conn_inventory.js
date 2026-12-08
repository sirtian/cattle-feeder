const comps = await eda.pcb_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const d = c.getState_Designator();
  if (!/^J/.test(d)) continue;
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for (const p of ps) {
    const x=p.getState_X(), y=p.getState_Y();
    x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y);
  }
  out.push({ d, x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation ? c.getState_Rotation() : 0,
    fp: c.getState_Footprint ? c.getState_Footprint() : null, pads: ps.length,
    bbox: { x0, x1, y0, y1 } });
}
out.sort((a,b)=>a.d.localeCompare(b.d, undefined, {numeric:true}));
return out;
