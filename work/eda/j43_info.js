const comps=await eda.pcb_PrimitiveComponent.getAll();
const j=comps.find(c=>c.getState_Designator()==='J43');
const u1=comps.find(c=>c.getState_Designator()==='U1');
return { j43: j && {x:j.getState_X(),y:j.getState_Y(),rot:j.getState_Rotation()}, u1: u1 && {x:u1.getState_X(),y:u1.getState_Y()} };
