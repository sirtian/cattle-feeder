const comps=await eda.pcb_PrimitiveComponent.getAll();
const j=comps.find(c=>c.getState_Designator()==='J14');
await eda.pcb_PrimitiveComponent.modify(j.getState_PrimitiveId(), { y: -1745.0 });
return { ok: true, x: j.getState_X(), y: -1745.0 };
