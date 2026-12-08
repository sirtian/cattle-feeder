const comps=await eda.pcb_PrimitiveComponent.getAll();
const c=comps.find(x=>x.getState_Designator()==='C3');
return {x:c.getState_X(),y:c.getState_Y(),rot:c.getState_Rotation()};
