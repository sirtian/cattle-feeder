const want = ['J17','J18','J19','J33','J34','J35'];
const comps = await eda.sch_PrimitiveComponent.getAll();
const wires = await eda.sch_PrimitiveWire.getAll();
const out = [];
for (const d of want) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) continue;
  const ps = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  const p1 = ps.find(p => String(p.getState_PinNumber()) === '1');
  if (!p1) continue;
  const px = p1.getState_X(), py = p1.getState_Y();
  let target = null, far = null;
  for (const w of wires) {
    const line = w.getState_Line() || [];
    const pts = [];
    for (let i=0;i+1<line.length;i+=2) pts.push([line[i],line[i+1]]);
    if (!pts.some(([x,y]) => Math.abs(x-px)<8 && Math.abs(y-py)<8)) continue;
    if (w.getState_Net() !== '5V') continue;
    target = w;
    far = pts.reduce((a,b) => (Math.hypot(b[0]-px,b[1]-py) > Math.hypot(a[0]-px,a[1]-py) ? b : a));
    break;
  }
  if (!target) { out.push({ d, status: 'no 5V wire' }); continue; }
  let port = null;
  for (const cc of comps) {
    if ((cc.getState_ComponentType ? cc.getState_ComponentType() : '') !== 'netport') continue;
    if (Math.abs(cc.getState_X()-far[0])<6 && Math.abs(cc.getState_Y()-far[1])<6) { port = cc; break; }
  }
  const aw = target.toAsync ? target.toAsync() : target;
  aw.setState_Net('EXC_5V'); if (aw.done) await aw.done();
  if (port) {
    const ap = port.toAsync ? port.toAsync() : port;
    if (ap.setState_Net) ap.setState_Net('EXC_5V');
    if (ap.done) await ap.done();
  }
  out.push({ d, wire: target.getState_PrimitiveId(), port: port ? port.getState_PrimitiveId() : null });
}
return out;
