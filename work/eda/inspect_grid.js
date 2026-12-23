const ids = new Set(['c8c91b06de494089','f65706be0b5e4f4e']);
const out = { comps: [], attrs: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
for (const c of comps) {
  if (ids.has(c.getState_PrimitiveId())) {
    const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
    out.comps.push({id:c.getState_PrimitiveId(), t:c.getState_ComponentType(), name:c.getState_Name(), net:c.getState_Net(), x:c.getState_X(), y:c.getState_Y(), rot:c.getState_Rotation(), pins:pins.map(p=>({x:p.getState_X(),y:p.getState_Y()}))});
  }
}
const attrs = await eda.sch_PrimitiveAttribute.getAll();
for (const a of attrs) {
  const p=String(a.getState_ParentPrimitiveId()||'').split('-')[0];
  if (ids.has(a.getState_PrimitiveId()) || ids.has(p)) out.attrs.push({id:a.getState_PrimitiveId(),p,key:a.getState_Key(),val:a.getState_Value(),x:a.getState_X(),y:a.getState_Y()});
}
return out;
