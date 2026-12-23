const out = {};
const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === 'ec3293e4b6914afd');
const orig = w.getState_Line();
try { w.setState_Line(orig); const d=w.done(); if(d&&d.then) await d; out.sameLineOk = true; } catch(e) { out.sameLineErr = String(e).slice(0,100); }
// try a nearby simple wire on another id to test
const w2 = wires.find(x => x.getState_PrimitiveId() === 'cc15c7ed91294105');
try { const l = w2.getState_Line(); w2.setState_Line([220,195,220,275,255,195,220,195]); const d=w2.done(); if(d&&d.then) await d; out.cc15Ok = true; } catch(e) { out.cc15Err = String(e).slice(0,100); }
return out;
