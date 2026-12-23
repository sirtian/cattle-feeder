const wires = await eda.sch_PrimitiveWire.getAll();
const out = [];
for (const w of wires) {
  const ln = w.getState_Line() || [];
  const xs = ln.filter((_,i)=>i%2===0), ys = ln.filter((_,i)=>i%2===1);
  if (w.getState_Net() === 'RST_ADC' || (Math.max(...xs) > 900 && Math.max(...ys) < 620)) out.push({ id: w.getState_PrimitiveId(), net: w.getState_Net(), line: ln });
}
const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_PrimitiveId() === '2b3f6b24425e430e');
const pins = c ? (await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId())) : [];
return { wires: out, port: c ? { x: c.getState_X(), y: c.getState_Y(), pin: pins.map(p=>({x:p.getState_X(),y:p.getState_Y()})) } : null };
