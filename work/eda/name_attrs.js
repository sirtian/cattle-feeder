const all = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const a of all) {
  let key = null, val = null, x = null, y = null;
  try { key = a.getState_Key(); } catch(e) {}
  if (key !== 'Name') continue;
  try { val = a.getState_Value(); } catch(e) {}
  try { x = a.getState_X(); y = a.getState_Y(); } catch(e) {}
  if (x !== null && x > 440 && x < 620 && y > 400 && y < 560) out.push({ id: a.getState_PrimitiveId(), x, y, val });
}
return out;
