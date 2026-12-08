const want = ['J30','J31','J32','J33','J34','J35'];
const comps = await eda.sch_PrimitiveComponent.getAll();
const pins = [];
for (const d of want) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) continue;
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  for (const p of ps) {
    if (String(p.getState_PinNumber()) === '1') pins.push({ d, x: p.getState_X(), y: p.getState_Y() });
  }
}
const wires = await eda.sch_PrimitiveWire.getAll();
const near = [];
for (const w of wires) {
  const line = w.getState_Line() || [];
  const pts = [];
  for (let i=0;i+1<line.length;i+=2) pts.push([line[i],line[i+1]]);
  for (const [x,y] of pts) {
    for (const p of pins) {
      if (Math.abs(x-p.x) < 8 && Math.abs(y-p.y) < 8) near.push({ d:p.d, net:w.getState_Net(), id:w.getState_PrimitiveId(), line });
    }
  }
}
return { pins, near };
