const out = {};
const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_PrimitiveId() === 'c8c91b06de494089');
if (c) { c.setState_X(675); c.setState_Y(295); const d=c.done(); if(d&&d.then) await d; out.port={x:c.getState_X(), y:c.getState_Y()}; }
const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === 'f65706be0b5e4f4e');
if (w) {
  try { w.setState_Line([635,265,675,265, 675,265,675,295]); const d=w.done(); if(d&&d.then) await d; out.wire=w.getState_Line(); }
  catch(e) { out.wireErr=String(e).slice(0,100); }
}
return out;
