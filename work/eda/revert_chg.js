const lines = await eda.pcb_PrimitiveLine.getAll();
const del = [];
for (const l of lines) {
  if (l.getState_Net() !== 'CHG_TX') continue;
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  const near=(a,b,c,d)=>Math.hypot(a-c,b-d)<1.5;
  if ((near(x1,y1,-2028,-2626)&&near(x2,y2,-1872,-2478)) || (near(x1,y1,-1872,-2478)&&near(x2,y2,-1866,-2478)) || (near(x1,y1,-1866,-2478)&&near(x2,y2,-1602,-2206))) del.push(l.getState_PrimitiveId());
}
await eda.pcb_PrimitiveLine.delete(del);
const made=[];
made.push(await eda.pcb_PrimitiveLine.create('CHG_TX', 2, -2028, -2626, -1872, -2470, 8, false));
made.push(await eda.pcb_PrimitiveLine.create('CHG_TX', 2, -1872, -2470, -1866, -2470, 8, false));
made.push(await eda.pcb_PrimitiveLine.create('CHG_TX', 2, -1866, -2470, -1602, -2206, 8, false));
return { del: del.length, made: made.filter(Boolean).length };
