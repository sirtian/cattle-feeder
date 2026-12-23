const d = eda.sch_Document;
const out = { keys: d ? Object.getOwnPropertyNames(Object.getPrototypeOf(d)) : null, statics: d ? Object.getOwnPropertyNames(d) : null };
if (d) {
  const vals = {};
  for (const k of (out.keys || []).filter(k => /^get/i.test(k))) { try { const v = d[k](); vals[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0,200) : v; } catch(e) { vals[k] = 'ERR'; } }
  out.vals = vals;
}
return out;
