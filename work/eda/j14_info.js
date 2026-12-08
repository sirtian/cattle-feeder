const comps=await eda.pcb_PrimitiveComponent.getAll();
const j=comps.find(c=>c.getState_Designator()==='J14');
const ps=await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(j.getState_PrimitiveId());
const pads=ps.map(p=>({num:String(p.getState_Number?p.getState_Number():p.getState_PadNumber()),net:p.getState_Net(),x:p.getState_X(),y:p.getState_Y()}));
// SW net pads
const all=await eda.pcb_PrimitivePad.getAll();
const sw=[];
for(const p of all){if(p.getState_Net&&p.getState_Net()==='SW') sw.push({x:p.getState_X(),y:p.getState_Y(),layer:p.getState_Layer&&p.getState_Layer()});}
return {j14:{x:j.getState_X(),y:j.getState_Y(),rot:j.getState_Rotation()},pads,sw};
