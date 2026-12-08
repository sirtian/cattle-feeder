const lines = await eda.pcb_PrimitiveLine.getAll();
const out=[];
for (const l of lines) {
  if (l.getState_Net()!=='AIN0') continue;
  const x1=l.getState_StartX(), y1=l.getState_StartY(), x2=l.getState_EndX(), y2=l.getState_EndY();
  if (Math.min(Math.hypot(x1+1872.6,y1+2447.2),Math.hypot(x2+1872.6,y2+2447.2))<60) out.push({id:l.getState_PrimitiveId(),layer:l.getState_Layer(),x1,y1,x2,y2});
}
const vias = await eda.pcb_PrimitiveVia.getAll();
const vv=[];
for (const v of vias) if (v.getState_Net()==='AIN0' && Math.hypot(v.getState_X()+1872.6,v.getState_Y()+2447.2)<40) vv.push({id:v.getState_PrimitiveId(),x:v.getState_X(),y:v.getState_Y()});
return {out,vv};
