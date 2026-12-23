const attrs = await eda.sch_PrimitiveAttribute.getAll();
const ids = new Set(['1817e788e2f140af','9e88447e96dc471f','ae58c8cb2408483b','5cad68d3337a4703','e7093cb2a0994290']);
const out = [];
for (const a of attrs) {
  const pid = a.getState_ParentPrimitiveId ? a.getState_ParentPrimitiveId() : null;
  const x = a.getState_X(), y = a.getState_Y();
  if (ids.has(pid) || x > 1150) out.push({ id: a.getState_PrimitiveId(), parent: pid, key: a.getState_Key(), val: a.getState_Value(), x, y, rot: a.getState_Rotation() });
}
return out;
