const comps = await eda.pcb_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_Designator() === 'J12');
const keys = Object.getOwnPropertyNames(Object.getPrototypeOf(c)).filter(k => k.startsWith('getState_'));
const o = { keys, sample: {} };
for (const k of keys) { try { const v = c[k](); o.sample[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0, 150) : v; } catch (e) { o.sample[k] = 'ERR'; } }
return o;
