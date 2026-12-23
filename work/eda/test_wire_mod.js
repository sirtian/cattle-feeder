const out = {};
out.type_modify = typeof eda.sch_PrimitiveWire.modify;
out.keys = Object.getOwnPropertyNames(eda.sch_PrimitiveWire);
out.proto = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.sch_PrimitiveWire)).slice(0,40);
const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === 'ec3293e4b6914afd');
out.found = !!w;
if (w) {
  out.before = w.getState_Line();
  try { w.reset(); w.setState_Line([220,175,255,175,220,140,220,175]); const d=w.done(); if(d&&d.then) await d; out.after=w.getState_Line(); } catch(e){ out.err=String(e); }
  try { const m = await w.toAsync(); out.toAsync = !!m; } catch(e) { out.toAsyncErr = String(e).slice(0,60); }
}
return out;
