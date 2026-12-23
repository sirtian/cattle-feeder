const comps = await eda.sch_PrimitiveComponent.getAll();
const s = comps.find(c => { try { return c.getState_ComponentType && c.getState_ComponentType() === 'sheet'; } catch(e) { return false; } });
if (!s) return { found: false };
const o = {};
for (const k of ['ComponentType','Component','Symbol','Footprint','OtherProperty','Name','SubPartName','X','Y','Rotation','UniqueId']) {
  try { const f = s['getState_'+k]; if (typeof f === 'function') { const v = f.call(s); o[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0,300) : v; } } catch(e) { o[k] = 'ERR'; }
}
return o;
