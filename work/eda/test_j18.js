const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_Designator() === 'J18');
if (!c) return { missing:true };
const id = c.getState_PrimitiveId();
const x = c.getState_X(), y = c.getState_Y();
await eda.sch_PrimitiveComponent.modify(id, { x: x + 120 });
const back = (await eda.sch_PrimitiveComponent.getAll()).find(z => z.getState_PrimitiveId() === id);
const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
const netByPin = { '1':'EXC_5V', '2':'GND', '3':'AIN0_F', '4':'AIN1_F' };
const out = [];
for (const p of ps) {
  const n = String(p.getState_PinNumber());
  const net = netByPin[n];
  const px = p.getState_X(), py = p.getState_Y();
  const port = await eda.sch_PrimitiveComponent.createNetPort('BI', net, px + 30, py, 0, false);
  const w = await eda.sch_PrimitiveWire.create([px, py, px + 30, py], net);
  out.push({ n, net, port: port ? port.getState_PrimitiveId():null, wire: w ? w.getState_PrimitiveId():null });
}
return { moved:[back.getState_X(), back.getState_Y()], out };
