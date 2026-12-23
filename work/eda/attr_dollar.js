const all = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const a of all) {
  let val = null, key = null, x = null, y = null;
  try { val = a.getState_Value ? a.getState_Value() : null; } catch(e) {}
  try { key = a.getState_Key ? a.getState_Key() : null; } catch(e) {}
  try { x = a.getState_X ? a.getState_X() : null; y = a.getState_Y ? a.getState_Y() : null; } catch(e) {}
  if ((val && String(val).indexOf('$1N') >= 0) || (val === 'VC')) out.push({ x, y, key, val, id: a.getState_PrimitiveId ? a.getState_PrimitiveId() : null });
}
return out;
