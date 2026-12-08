const comps=await eda.pcb_PrimitiveComponent.getAll();
const c=comps.find(x=>x.getState_Designator()==='U40');
const id=c.getState_PrimitiveId();
const from=[c.getState_X(),c.getState_Y()];
await eda.pcb_PrimitiveComponent.modify(id,{x:-2677,y:-3110});
const back=(await eda.pcb_PrimitiveComponent.getAll()).find(z=>z.getState_PrimitiveId()===id);
return {from,to:[back.getState_X(),back.getState_Y()]};
