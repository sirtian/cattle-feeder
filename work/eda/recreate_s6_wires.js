const out = { steps: [] };
try { out.del = await eda.sch_PrimitiveWire.delete(['ec3293e4b6914afd','1dc1b633546149d2','4f7d83bb212b48ee']); } catch(e) { out.delErr = String(e).slice(0,120); }
async function mkWire(line, net, tag) {
  try {
    const r = await eda.sch_PrimitiveWire.create(line, net);
    out.steps.push({tag, ok: !!r, id: r && r.getState_PrimitiveId ? r.getState_PrimitiveId() : null});
    return r;
  } catch(e) { out.steps.push({tag, err:String(e).slice(0,120)}); return null; }
}
await mkWire([255,175,220,175, 220,175,220,140], 'GND', 'gnd_j40');
await mkWire([685,275,705,275, 705,275,705,360, 705,360,565,360, 565,360,565,340, 605,255,585,255, 585,255,585,360], '3V3', '3v3_u41');
await mkWire([685,245,705,245, 705,245,705,140, 705,140,575,140, 575,140,575,160, 605,265,585,265, 585,265,585,140], 'GND', 'gnd_u41');
const wires = await eda.sch_PrimitiveWire.getAll();
out.newWires = wires.filter(w => out.steps.some(s => s.id && s.id === w.getState_PrimitiveId())).map(w => ({id:w.getState_PrimitiveId(), net:w.getState_Net(), line:w.getState_Line()}));
return out;
