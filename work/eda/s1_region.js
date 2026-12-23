const comps = await eda.sch_PrimitiveComponent.getAll();
const out = { comps: [], wires: [], attrs: [] };
for (const c of comps) {
  const d = c.getState_Designator ? c.getState_Designator() : '';
  const t = c.getState_ComponentType();
  const net = c.getState_Net ? c.getState_Net() : '';
  if (['R4','R5','R6','R7','C7','C8','J2'].includes(d) || net === '24V_SENSE' || net === '48V_SENSE' || net === '48V_IN') {
    const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
    out.comps.push({id:c.getState_PrimitiveId(), d, t, name:c.getState_Name ? c.getState_Name() : '', net, x:c.getState_X(), y:c.getState_Y(), pins: pins.map(p=>({n:p.getState_PinNumber(), x:p.getState_X(), y:p.getState_Y()}))});
  }
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  const ln = w.getState_Line() || [];
  const xs = ln.filter((_,i)=>i%2===0), ys = ln.filter((_,i)=>i%2===1);
  if (!xs.length) continue;
  if (ys.some(y=>y>=690 && y<=880) && xs.some(x=>x>=250 && x<=680)) {
    out.wires.push({id:w.getState_PrimitiveId(), net:w.getState_Net(), line:ln});
  }
}
return out;
