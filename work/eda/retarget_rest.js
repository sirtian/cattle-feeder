const jobs = [
  { d:'J19', dx:150, nets:{'1':'EXC_5V','2':'GND','3':'AIN0_F','4':'AIN1_F'} },
  { d:'J33', dx:150, nets:{'1':'EXC_5V','2':'GND','3':'AIN2_F','4':'AIN3_F'} },
  { d:'J34', dx:150, nets:{'1':'EXC_5V','2':'GND','3':'AIN2_F','4':'AIN3_F'} },
  { d:'J35', dx:150, nets:{'1':'EXC_5V','2':'GND','3':'AIN2_F','4':'AIN3_F'} }
];
const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const job of jobs) {
  const c = comps.find(x => x.getState_Designator() === job.d);
  if (!c) { out.push({d:job.d, missing:true}); continue; }
  const id = c.getState_PrimitiveId();
  await eda.sch_PrimitiveComponent.modify(id, { x: c.getState_X() + job.dx });
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  const made = [];
  for (const p of ps) {
    const n = String(p.getState_PinNumber());
    const net = job.nets[n];
    if (!net) continue;
    const px = p.getState_X(), py = p.getState_Y();
    await eda.sch_PrimitiveComponent.createNetPort('BI', net, px + 30, py, 0, false);
    await eda.sch_PrimitiveWire.create([px, py, px + 30, py], net);
    made.push(n);
  }
  out.push({ d: job.d, pins: made });
}
return out;
