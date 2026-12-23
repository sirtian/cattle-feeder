const out = { steps: [] };
const origRes = null;
const wires0 = await eda.sch_PrimitiveWire.getAll();
// identify new wires in U41 region (x>500,y<400) that were not original 1dc1/4f7d
const delIds = [];
for (const w of wires0) {
  const ln = w.getState_Line() || [];
  const xs = ln.filter((_,i)=>i%2===0), ys = ln.filter((_,i)=>i%2===1);
  if (!xs.length) continue;
  const net = w.getState_Net();
  const id = w.getState_PrimitiveId();
  // our created segments near U41 (maxx 705, y<=360) or old GND wire 924f (near 220)
  const inU41 = (Math.min(...xs) > 500 && Math.max(...xs) <= 720 && Math.max(...ys) <= 365 && (net === '3V3' || net === 'GND') && id !== '0c99ded17e5f40c5' && id !== '5acaff3e85f14e3e');
  if (inU41) delIds.push(id);
}
out.delIds = delIds;
if (delIds.length) { try { out.deleted = await eda.sch_PrimitiveWire.delete(delIds); } catch(e) { out.delErr = String(e).slice(0,100); } }
async function mkWire(line, net, tag) {
  try { const r = await eda.sch_PrimitiveWire.create(line, net); out.steps.push({tag, ok:true, id: r && r.getState_PrimitiveId ? r.getState_PrimitiveId() : null}); }
  catch(e) { out.steps.push({tag, err:String(e).slice(0,100)}); }
}
await mkWire([685,275,705,275, 705,275,705,360, 705,360,565,360, 565,360,565,340], '3V3', '3v3_right');
await mkWire([685,245,720,245, 720,245,720,150, 720,150,575,150, 575,150,575,160], 'GND', 'gnd_right');
// netports on left pins pin3 (3V3), pin2 (GND) rot180
for (const [net,x,y] of [['3V3',605,255],['GND',605,265]]) {
  try { const p = await eda.sch_PrimitiveComponent.createNetPort('BI', net, x, y, 180, false); out.steps.push({tag:'port_'+net, ok: !!p}); }
  catch(e) { out.steps.push({tag:'port_'+net, err:String(e).slice(0,100)}); }
}
// replace BMS_A and BMS_B wires
const wires = await eda.sch_PrimitiveWire.getAll();
for (const [id, line, tag] of [
  ['e34d50ba5219481d', [685,255,740,255, 740,255,740,380, 740,380,75,380, 75,380,75,580], 'bms_a'],
  ['249e3915b2704ba7', [685,265,760,265, 760,265,760,395, 760,395,110,395, 110,395,110,540], 'bms_b']
]) {
  const w = wires.find(x => x.getState_PrimitiveId() === id);
  if (!w) { out.steps.push({tag, err:'nf'}); continue; }
  try { w.setState_Line(line); const d = w.done(); if (d && d.then) await d; out.steps.push({tag, ok:true}); }
  catch(e) { out.steps.push({tag, err:String(e).slice(0,100)}); }
}
return out;
