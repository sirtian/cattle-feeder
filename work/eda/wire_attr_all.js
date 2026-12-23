const attrs = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const a of attrs) {
  const p = String(a.getState_ParentPrimitiveId() || '');
  if (p === 'ec3293e4b6914afd' || p === 'cc15c7ed91294105') out.push({id:a.getState_PrimitiveId(), key:a.getState_Key(), val:a.getState_Value(), x:a.getState_X(), y:a.getState_Y()});
}
return out;
