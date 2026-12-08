const out = [];
for (const net of ['GND','24V_P']) {
  for (const p of await eda.pcb_PrimitivePour.getAll(net)) {
    out.push({ net, layer: p.getState_Layer(), name: p.getState_PourName && p.getState_PourName() });
    await eda.pcb_PrimitivePour.delete(p.getState_PrimitiveId());
  }
}
return out;
