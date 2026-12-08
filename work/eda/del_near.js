const pts = [[-6685,2217],[-6437,4240]];
function dseg(px,py,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1; const L=dx*dx+dy*dy; let t=L===0?0:((px-x1)*dx+(py-y1)*dy)/L; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-(x1+t*dx),py-(y1+t*dy)); }
const lines = await eda.pcb_PrimitiveLine.getAll();
const del = [];
for (const l of lines) {
  if (l.getState_Net() !== 'GND') continue;
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  for (const p of pts) {
    if (dseg(p[0],p[1],x1,y1,x2,y2) < 30) { del.push(l.getState_PrimitiveId()); break; }
  }
}
await eda.pcb_PrimitiveLine.delete(del);
return del.length;
