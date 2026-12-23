const as = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const a of as) {
  let k=null,v=null,x=null,y=null;
  try { k=a.getState_Key(); } catch(e) {}
  try { v=a.getState_Value(); } catch(e) {}
  try { x=a.getState_X(); y=a.getState_Y(); } catch(e) {}
  if (x===null) continue;
  if (x>440 && x<600 && y>400 && y<540) out.push({ id:a.getState_PrimitiveId(), key:k, val:v, x, y });
}
return out;
