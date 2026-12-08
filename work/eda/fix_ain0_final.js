// delete moved AIN0 via near (-1858,-2434)
const vias = await eda.pcb_PrimitiveVia.getAll();
const delV = [];
for (const v of vias) {
  if (v.getState_Net() !== 'AIN0') continue;
  if (Math.abs(v.getState_X() + 1858) < 3 && Math.abs(v.getState_Y() + 2434) < 3) delV.push(v.getState_PrimitiveId());
}
await eda.pcb_PrimitiveVia.delete(delV);
// restore via at original position
const nv = await eda.pcb_PrimitiveVia.create('AIN0', -1872.6, -2447.2, 12.2, 24);
// adjust CHG_TX segments
const lines = await eda.pcb_PrimitiveLine.getAll();
const del = [];
for (const l of lines) {
  if (l.getState_Net() !== 'CHG_TX') continue;
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  const near=(a,b,c,d)=>Math.hypot(a-c,b-d)<1.5;
  if ((near(x1,y1,-2028,-2626)&&near(x2,y2,-1872,-2470)) || (near(x1,y1,-1872,-2470)&&near(x2,y2,-1866,-2470)) || (near(x1,y1,-1866,-2470)&&near(x2,y2,-1602,-2206))) del.push(l.getState_PrimitiveId());
}
await eda.pcb_PrimitiveLine.delete(del);
const made=[];
made.push(await eda.pcb_PrimitiveLine.create('CHG_TX', 2, -2028, -2626, -1872, -2478, 8, false));
made.push(await eda.pcb_PrimitiveLine.create('CHG_TX', 2, -1872, -2478, -1866, -2478, 8, false));
made.push(await eda.pcb_PrimitiveLine.create('CHG_TX', 2, -1866, -2478, -1602, -2206, 8, false));
return { delV: delV.length, nv: !!nv, del: del.length, made: made.filter(Boolean).length };
