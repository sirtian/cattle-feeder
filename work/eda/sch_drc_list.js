const v = await eda.sch_Drc.check(true, false, true);
const arr = Array.isArray(v) ? v : [];
const out = [];
for (const e of arr) {
  const prims = (e.primitives || []).map(p => ({ id: p.primitiveId, sheet: p.sheet, name: p.name, x: p.x, y: p.y }));
  out.push({ type: e.type, rule: e.rule, msg: e.message || e.msg || null, prims });
}
return { count: arr.length, out };
