const out = { attrs: [], texts: [] };
const as = await eda.sch_PrimitiveAttribute.getAll();
for (const a of as) {
  let k=null,v=null,x=null,y=null;
  try { k=a.getState_Key(); } catch(e) {}
  try { v=a.getState_Value(); } catch(e) {}
  try { x=a.getState_X(); y=a.getState_Y(); } catch(e) {}
  const sv = String(v);
  if (sv.indexOf('1N7')>=0 || (k && String(k).indexOf('Net')>=0)) out.attrs.push({ id:a.getState_PrimitiveId(), key:k, val:v, x, y });
}
const ts = await eda.sch_PrimitiveText.getAll();
for (const t of ts) {
  let s=null,x=null,y=null;
  try { s=t.getState_Text ? t.getState_Text() : (t.getState_Value ? t.getState_Value() : null); } catch(e) {}
  try { x=t.getState_X(); y=t.getState_Y(); } catch(e) {}
  out.texts.push({ x, y, s });
}
return out;
