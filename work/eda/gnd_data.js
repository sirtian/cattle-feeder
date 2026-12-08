const pours = await eda.pcb_PrimitivePour.getAll('GND');
const cr = await pours[0].getCopperRegion();
const fills = cr.getState_PourFills().map(f => ({ id: f.id, src: f.path.getSource() }));
const pads = [];
try {
  const all = await eda.pcb_PrimitivePad.getAll();
  for (const p of all) {
    const net = p.getState_Net ? p.getState_Net() : null;
    if (net !== 'GND') continue;
    pads.push({ id: p.getState_PrimitiveId(), comp: p.getState_Component && p.getState_Component(), num: p.getState_Number && p.getState_Number(), x: p.getState_X(), y: p.getState_Y(), layer: p.getState_Layer && p.getState_Layer() });
  }
} catch (e) { pads.push({ err: String(e) }); }
const vias = [];
const allv = await eda.pcb_PrimitiveVia.getAll();
for (const v of allv) {
  if (v.getState_Net() !== 'GND') continue;
  vias.push({ id: v.getState_PrimitiveId(), x: v.getState_X(), y: v.getState_Y(), d: v.getState_Diameter && v.getState_Diameter() });
}
return { fills, nPads: pads.length, pads, nVias: vias.length, vias: vias.slice(0, 300) };
