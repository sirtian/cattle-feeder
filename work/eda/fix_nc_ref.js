const out = {};
const comps = await eda.sch_PrimitiveComponent.getAll();
const target = comps.find(c => c.getState_PrimitiveId() === '7c75f02e8df14e62' || c.getState_Designator() === 'U60');
if (!target) return {err:'U60 not found'};
out.des = target.getState_Designator();
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(target.getState_PrimitiveId());
out.pins = [];
for (const p of pins) {
  const num = p.getState_PinNumber();
  if (['1','3','5','7','8'].includes(String(num))) {
    try { p.setState_NoConnected(true); await p.done(); out.pins.push({num, nc:p.getState_NoConnected()}); }
    catch(e){ out.pins.push({num, err:String(e).slice(0,80)}); }
  }
}
return out;
