const out = {};
const apis = ['sch_PrimitiveText','sch_PrimitiveAttribute','sch_PrimitiveCircle','sch_PrimitiveRectangle','sch_PrimitiveArc','sch_PrimitivePolygon','sch_PrimitivePin','sch_PrimitiveObject'];
for (const name of apis) {
  try {
    const api = eda[name];
    if (!api || !api.getAll) { out[name] = 'no getAll'; continue; }
    const all = await api.getAll();
    const arr = Array.isArray(all) ? all : [];
    const hits = [];
    for (const p of arr) {
      let x = null, y = null;
      try { x = p.getState_X ? p.getState_X() : (p.getState_CenterX ? p.getState_CenterX() : null); y = p.getState_Y ? p.getState_Y() : (p.getState_CenterY ? p.getState_CenterY() : null); } catch(e) {}
      if (x === null) continue;
      if (Math.abs(x - 465) < 60 && Math.abs(y - 420) < 60) hits.push({ x, y, t: p.getState_PrimitiveType ? p.getState_PrimitiveType() : name });
    }
    out[name] = { total: arr.length, hits: hits.slice(0, 10) };
  } catch (e) { out[name] = 'ERR ' + String(e).slice(0,60); }
}
return out;
