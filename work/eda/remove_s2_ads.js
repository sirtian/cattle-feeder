const out = {};
try { out.delWires = await eda.sch_PrimitiveWire.delete(['35132a694f9b4233','fe8568962dba417f']); } catch(e) { out.delErr = String(e).slice(0,120); }
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId('d5f1772a1ccf42fb');
out.nc = [];
for (const p of pins) {
  const n = String(p.getState_PinNumber());
  if (n === '17' || n === '18') {
    try { p.setState_NoConnected(true); await p.done(); out.nc.push({n, nc:p.getState_NoConnected()}); }
    catch(e) { out.nc.push({n, err:String(e).slice(0,80)}); }
  }
}
const wires = await eda.sch_PrimitiveWire.getAll();
out.remainingNets = [...new Set(wires.map(w => w.getState_Net()))].sort();
return out;
