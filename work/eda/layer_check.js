const out = { pours: [] };
for (const net of ['GND','24V_P']) {
  for (const p of await eda.pcb_PrimitivePour.getAll(net)) out.pours.push({ net, layer: p.getState_Layer(), name: p.getState_PourName && p.getState_PourName() });
}
const lines = await eda.pcb_PrimitiveLine.getAll();
const byLayer = {};
for (const l of lines) { const k = l.getState_Layer(); byLayer[k] = (byLayer[k]||0)+1; }
out.trackLayers = byLayer;
const vias = await eda.pcb_PrimitiveVia.getAll();
const vby = {};
for (const v of vias) { const k = v.getState_Net(); }
out.vias = vias.length;
return out;
