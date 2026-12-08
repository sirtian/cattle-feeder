const res = [];
for (const net of ['GND','24V_P']) {
  const pours = await eda.pcb_PrimitivePour.getAll(net);
  const seen = {};
  for (const p of pours) {
    const key = p.getState_Layer();
    if (seen[key]) { await eda.pcb_PrimitivePour.delete(p.getState_PrimitiveId()); res.push({ net, del: p.getState_PrimitiveId() }); continue; }
    seen[key] = true;
    await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { preserveSilos: false });
    const r = await p.rebuildCopperRegion();
    res.push({ net, kept: p.getState_PrimitiveId(), layer: key, silos: p.getState_PreserveSilos(), rebuilt: !!r });
  }
}
return res;
