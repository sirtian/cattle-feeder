const attrs = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const [id, dx, dy] of [['5a3a46ac77574784',-190,-310],['f43c576a04b04cea',-190,-310]]) {
  const a = attrs.find(x => x.getState_PrimitiveId() === id);
  if (!a) { out.push({id, err:'nf'}); continue; }
  a.setState_X(a.getState_X() + dx);
  a.setState_Y(a.getState_Y() + dy);
  try { const d = a.done(); if (d && d.then) await d; } catch(e) { out.push({id, err:String(e).slice(0,60)}); continue; }
  out.push({id, x:a.getState_X(), y:a.getState_Y()});
}
return out;
