const attrs = await eda.sch_PrimitiveAttribute.getAll();
const ids = new Set(['8ffbd8190dff4e68','fde2bb154d9c42e0','7fca9e7359db4ff4','2d5bdbb6dd8b4a67','ce83ea09ebe24e64','df76c188aae14143','b0efedaff6b541a5','da6b079c4c2d4076','e533f2de7ee54f4e','9caed82c54a34c02','8380afe2c5064a4e','4c2e29d216a44f4d']);
const out = [];
for (const a of attrs) {
  if (ids.has(a.getState_PrimitiveId())) out.push({id:a.getState_PrimitiveId(), key:a.getState_Key(), x:a.getState_X(), y:a.getState_Y()});
}
// also attrs still oob
const oob = [];
for (const a of attrs) {
  const x=a.getState_X(), y=a.getState_Y();
  if (x!=null && (x<0||x>1160||y<0||y>815)) oob.push({id:a.getState_PrimitiveId(),parent:a.getState_ParentPrimitiveId(),key:a.getState_Key(),x,y});
}
return { out, oob };
