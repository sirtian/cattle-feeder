const res = [];
for (const net of ['GND','24V_P']) {
  const pours = await eda.pcb_PrimitivePour.getAll(net);
  for (const p of pours) {
    const r = await p.rebuildCopperRegion();
    res.push({ net, layer: p.getState_Layer(), name: p.getState_PourName && p.getState_PourName(), rebuilt: !!r });
  }
}
return res;
