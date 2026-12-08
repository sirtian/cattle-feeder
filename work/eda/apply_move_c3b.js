const comps=await eda.pcb_PrimitiveComponent.getAll();
const c=comps.find(x=>x.getState_Designator()==='C3');
await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(),{x:-3481.700000,y:-3627.300000});
return {ok:true};