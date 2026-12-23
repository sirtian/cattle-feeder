const attrs = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const a of attrs) {
  const pid = a.getState_ParentPrimitiveId ? a.getState_ParentPrimitiveId() : '';
  if (pid && String(pid).startsWith('9e88447e96dc471f')) out.push({ id: a.getState_PrimitiveId(), parent: pid, key: a.getState_Key(), x: a.getState_X(), y: a.getState_Y() });
}
return out;
