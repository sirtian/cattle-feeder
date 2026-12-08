function dseg(px,py,x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1; const L=dx*dx+dy*dy; let t=L===0?0:((px-x1)*dx+(py-y1)*dy)/L; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-(x1+t*dx),py-(y1+t*dy)); }
const lines = await eda.pcb_PrimitiveLine.getAll();
const delT = [];
for (const l of lines) {
  if (l.getState_Net() !== 'GND') continue;
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  if (dseg(-6453,4173,x1,y1,x2,y2) < 45) { delT.push(l.getState_PrimitiveId()); continue; }
}
await eda.pcb_PrimitiveLine.delete(delT);
const vias = await eda.pcb_PrimitiveVia.getAll();
const delV = [];
for (const v of vias) {
  if (v.getState_Net() !== 'GND') continue;
  const x=v.getState_X(), y=v.getState_Y();
  if (Math.hypot(x+741, y+2581) < 6) { delV.push(v.getState_PrimitiveId()); }
}
await eda.pcb_PrimitiveVia.delete(delV);
return { delT: delT.length, delV: delV.length };
