const want = ['J17','J18','J19','J33','J34','J35'];
const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const d of want) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) continue;
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  const pins = ps.map(p => ({ n:String(p.getState_PinNumber()), x:p.getState_X(), y:p.getState_Y() }));
  const wires = await eda.sch_PrimitiveWire.getAll();
  const near = [];
  for (const w of wires) {
    const line = w.getState_Line() || [];
    for (let i=0;i+1<line.length;i+=2) {
      const x=line[i], y=line[i+1];
      for (const p of pins) if (Math.abs(x-p.x)<8 && Math.abs(y-p.y)<8)
        near.push({ pin:p.n, net:w.getState_Net(), id:w.getState_PrimitiveId(), line });
    }
  }
  out.push({ d, pins, near });
}
return out;
