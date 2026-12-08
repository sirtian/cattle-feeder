const vs = await eda.pcb_PrimitiveVia.getAll();
const v = vs.find(x => x.getState_Net() === 'GND');
const keys = Object.getOwnPropertyNames(Object.getPrototypeOf(v)).filter(k => k.startsWith('getState_'));
const o = { keys, sample: {} };
for (const k of keys) { try { const val = v[k](); o.sample[k] = (typeof val === 'object' && val) ? JSON.stringify(val).slice(0, 120) : val; } catch (e) { o.sample[k] = 'ERR'; } }
return o;
