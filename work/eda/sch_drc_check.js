const v = await eda.sch_Drc.check(true, false, true);
const arr = Array.isArray(v) ? v : [];
const sum = {};
for (const e of arr) {
  const k = (e && (e.name || e.errorType || e.type)) || 'unknown';
  sum[k] = (sum[k] || 0) + 1;
}
return { count: arr.length, summary: sum, sample: arr.slice(0, 8) };
