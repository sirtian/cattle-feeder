const comps=await eda.pcb_PrimitiveComponent.getAll();
for (const d of ['U42','U43']) {
  const c=comps.find(x=>x.getState_Designator()===d);
  if (c) await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x: c.getState_X()+60 });
}
return true;
