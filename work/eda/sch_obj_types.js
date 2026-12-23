const out = {};
for (const k of Object.keys(eda).filter(k => /^sch_/.test(k))) {
  try { if (eda[k] && typeof eda[k].getAll === 'function') { const a = await eda[k].getAll(); out[k] = Array.isArray(a) ? a.length : typeof a; } } catch (e) { out[k] = 'ERR'; }
}
return out;
