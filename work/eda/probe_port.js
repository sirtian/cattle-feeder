const comps = await eda.sch_PrimitiveComponent.getAll();
const p = comps.find(c => c.getState_PrimitiveId() === 'edb664d97e5f4294');
if (!p) return { missing:true };
return { name: p.getState_Name ? p.getState_Name() : null,
  net: p.getState_Net ? p.getState_Net() : null,
  other: p.getState_OtherProperty ? p.getState_OtherProperty() : null,
  comp: p.getState_Component ? p.getState_Component() : null };
