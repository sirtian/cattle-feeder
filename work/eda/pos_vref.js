const comps = await eda.pcb_PrimitiveComponent.getAll();
const out = {};
for (const d of ['U60','C98','C101','U37']) {
  const c = comps.find(x=>x.getState_Designator()===d);
  const ps = await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  out[d] = ps.map(p=>({n:String(p.getState_Number?p.getState_Number():p.getState_PadNumber()),net:p.getState_Net(),x:+p.getState_X().toFixed(0),y:+p.getState_Y().toFixed(0)}));
}
return out;
