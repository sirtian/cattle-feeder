const res = [];
for (const net of ['GND','24V_P']) {
  const pours = await eda.pcb_PrimitivePour.getAll(net);
  for (const p of pours) {
    const r = await p.rebuildCopperRegion();
    res.push({ net, id: p.getState_PrimitiveId(), silos: p.getState_PreserveSilos(), rebuilt: !!r });
  }
}
return res;
