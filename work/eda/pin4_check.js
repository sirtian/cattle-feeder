const comps = await eda.sch_PrimitiveComponent.getAll();
const u1 = comps.find(c => c.getState_Designator() === 'U1');
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(u1.getState_PrimitiveId());
const p = pins.find(x => String(x.getState_PinNumber()) === '4');
const keys = Object.getOwnPropertyNames(Object.getPrototypeOf(p));
const out = { keys };
for (const k of keys.filter(k => k.startsWith('getState_'))) {
  try { const v = p[k](); out[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0,120) : v; } catch(e) { out[k] = 'ERR'; }
}
// nearby graphic marks: check other primitive types at 465,420? list sch primitive collections on eda
out.edaKeys = Object.keys(eda).filter(k => /^sch_/.test(k));
return out;
