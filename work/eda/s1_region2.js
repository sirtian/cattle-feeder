const comps = await eda.sch_PrimitiveComponent.getAll();
const out = { comps: [], wires: [], flagsNear: [] };
for (const c of comps) {
  const t = c.getState_ComponentType();
  if (t === 'sheet') continue;
  const x=c.getState_X(), y=c.getState_Y();
  const d = c.getState_Designator ? c.getState_Designator() : '';
  const net = c.getState_Net ? c.getState_Net() : '';
  if ((x>=250 && x<=700 && y>=600 && y<=900) || ['R4','R5','R6','R7','C7','C8','J2'].includes(d) || net==='24V_SENSE'||net==='48V_SENSE'||net==='48V_IN') {
    out.comps.push({id:c.getState_PrimitiveId(), d, t, name:c.getState_Name ? c.getState_Name() : '', net, x, y});
  }
}
const wires = await eda.sch_PrimitiveWire.getAll();
const cids = new Set(out.comps.map(c=>c.id));
for (const w of wires) {
  const ln = w.getState_Line() || [];
  if (!ln.length) continue;
  const xs = ln.filter((_,i)=>i%2===0), ys = ln.filter((_,i)=>i%2===1);
  if ((Math.max(...xs)>=250 && Math.min(...xs)<=700 && Math.max(...ys)>=600 && Math.min(...ys)<=900) || cids.has('')) {
    out.wires.push({id:w.getState_PrimitiveId(), net:w.getState_Net(), line:ln});
  }
}
return out;
