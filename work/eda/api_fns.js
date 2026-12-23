const out = {};
for (const k of Object.keys(eda).filter(k => k.startsWith('sch_'))) {
  const o = eda[k];
  if (o && typeof o === 'object') out[k] = Object.keys(o);
}
return out;
