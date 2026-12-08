const comps=await eda.pcb_PrimitiveComponent.getAll();
const c=comps.find(x=>x.getState_Designator()==='U40');
const ps=await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
const nets=[...new Set(ps.map(p=>p.getState_Net()).filter(Boolean))];
return {x:c.getState_X(),y:c.getState_Y(),nets};
