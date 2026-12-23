const out = { steps: [] };
const wires = await eda.sch_PrimitiveWire.getAll();
async function setWire(id, segs, tag) {
  const w = wires.find(x => x.getState_PrimitiveId() === id);
  if (!w) { out.steps.push({tag, err:'nf'}); return; }
  try {
    w.setState_Line(segs);
    const d = w.done(); if (d && d.then) await d;
    out.steps.push({tag, ok:true, line:w.getState_Line()});
  } catch(e) { out.steps.push({tag, err:String(e).slice(0,80), id}); }
}
await setWire('1dc1b633546149d2', [605,255,585,255, 585,255,585,340, 585,340,565,340, 685,265,705,265, 705,265,705,360, 705,360,565,360, 565,360,565,340], '3V3');
await setWire('4f7d83bb212b48ee', [605,265,585,265, 585,265,585,180, 585,180,575,180, 575,180,575,160, 685,245,705,245, 705,245,705,140, 705,140,575,140, 575,140,575,160], 'GNDU41');
await setWire('ec3293e4b6914afd', [220,175,255,175, 220,140,220,175], 'GNDJ40');
return out;
