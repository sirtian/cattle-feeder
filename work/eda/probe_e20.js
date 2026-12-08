const out = { pads: [], vias: [] };
const pads = await eda.pcb_PrimitivePad.getAll();
for (const p of pads) {
  const x=p.getState_X ? p.getState_X() : null; if (x===null) continue;
  const y=p.getState_Y();
  if (Math.hypot(x+6657,y+1059)<80) out.pads.push({ id:p.getState_PrimitiveId(), x,y, net:p.getState_Net && p.getState_Net(), layer:p.getState_Layer && p.getState_Layer() });
}
const vias = await eda.pcb_PrimitiveVia.getAll();
for (const v of vias) {
  const x=v.getState_X(), y=v.getState_Y();
  if (Math.hypot(x+6657,y+1059)<120) out.vias.push({ id:v.getState_PrimitiveId(), x,y, net:v.getState_Net() });
}
const comps = await eda.pcb_PrimitiveComponent.getAll();
out.comps = [];
for (const c of comps) {
  if (Math.hypot(c.getState_X()+6657, c.getState_Y()+1059) < 400) out.comps.push({ d:c.getState_Designator(), x:c.getState_X(), y:c.getState_Y(), rot:c.getState_Rotation() });
}
return out;
