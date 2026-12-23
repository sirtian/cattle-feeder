const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const d of ['C5','C7','U1']) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) continue;
  const o = { d };
  for (const k of ['Component','Footprint','Device','Uuid','UniqueId','Symbol']) {
    try { const f = c['getState_' + k]; if (typeof f === 'function') { const v = f.call(c); o[k] = (typeof v === 'object') ? JSON.stringify(v).slice(0,180) : String(v).slice(0,180); } } catch(e) {}
  }
  out.push(o);
}
const c = comps.find(x => x.getState_Designator() === 'C5');
out.push({ allKeys: Object.getOwnPropertyNames(Object.getPrototypeOf(c)).filter(k => k.startsWith('getState_')) });
return out;
