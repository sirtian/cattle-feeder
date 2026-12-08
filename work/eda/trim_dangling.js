const pts = [[-6020,3780],[-5319,2246]];
const lines = await eda.pcb_PrimitiveLine.getAll();
const del = [];
for (const l of lines) {
  if (l.getState_Net() !== 'GND') continue;
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  for (const p of pts) {
    if ((Math.abs(x1-p[0])<1 && Math.abs(y1-p[1])<1) || (Math.abs(x2-p[0])<1 && Math.abs(y2-p[1])<1)) { del.push(l.getState_PrimitiveId()); break; }
  }
}
await eda.pcb_PrimitiveLine.delete(del);
return del.length;
