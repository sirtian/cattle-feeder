const comps = await eda.sch_PrimitiveComponent.getAll();
const u1 = comps.find(c => c.getState_Designator() === 'U1');
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(u1.getState_PrimitiveId());
const p = pins[0];
const keys = Object.getOwnPropertyNames(Object.getPrototypeOf(p)).filter(k => k.startsWith('getState_') || k.startsWith('setState_'));
const sample = {};
for (const k of keys) { try { const v = p[k](); sample[k] = (v && typeof v === 'object') ? JSON.stringify(v).slice(0,100) : v; } catch(e) { sample[k] = 'ERR'; } }
return { count: pins.length, keys, sample, u1: { x: u1.getState_X(), y: u1.getState_Y(), rot: u1.getState_Rotation(), mirror: u1.getState_Mirror() } };
