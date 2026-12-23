const out = { wires: [] };
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  const ln = w.getState_Line() || [];
  if (!ln.length) continue;
  const xs=ln.filter((_,i)=>i%2===0), ys=ln.filter((_,i)=>i%2===1);
  if (Math.max(...xs)>=600 && Math.min(...xs)<=760 && Math.max(...ys)>=230 && Math.min(...ys)<=320)
    out.wires.push({id:w.getState_PrimitiveId(), net:w.getState_Net(), line:ln});
}
const comps = await eda.sch_PrimitiveComponent.getAll();
out.comps=[];
for (const c of comps) {
  const t=c.getState_ComponentType(); if (t==='sheet') continue;
  const x=c.getState_X(), y=c.getState_Y();
  if (x>=600 && x<=760 && y>=230 && y<=320) out.comps.push({id:c.getState_PrimitiveId(),t,d:c.getState_Designator?c.getState_Designator():'',name:c.getState_Name?c.getState_Name():'',x,y});
}
return out;
