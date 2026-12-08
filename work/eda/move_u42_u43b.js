const comps=await eda.pcb_PrimitiveComponent.getAll();
const a=comps.find(x=>x.getState_Designator()==='U42');
const b=comps.find(x=>x.getState_Designator()==='U43');
if (a) await eda.pcb_PrimitiveComponent.modify(a.getState_PrimitiveId(), { y: a.getState_Y()-220 });
if (b) await eda.pcb_PrimitiveComponent.modify(b.getState_PrimitiveId(), { y: b.getState_Y()+300 });
return {a:!!a,b:!!b};
