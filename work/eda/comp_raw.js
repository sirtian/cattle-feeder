const comps = await eda.pcb_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_Designator() === 'U3') || comps[0];
const out = { d: c.getState_Designator() };
for (const k of ['getState_Component','getState_Footprint','getState_Name']) {
  try { const v = c[k](); out[k] = (typeof v === 'string') ? v.slice(0, 200) : JSON.stringify(v).slice(0, 200); } catch (e) { out[k] = 'ERR:' + String(e).slice(0, 80); }
}
return out;
