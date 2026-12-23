const out = [];
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId('03c8c2cb2a90a21d');
for (const p of pins) {
  const num = String(p.getState_PinNumber());
  if (['5','9','10','11'].includes(num)) {
    try { p.setState_NoConnected(true); await p.done(); out.push({num, nc:p.getState_NoConnected()}); }
    catch(e) { out.push({num, err:String(e).slice(0,80)}); }
  }
}
return out;
