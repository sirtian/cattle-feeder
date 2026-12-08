const res = [];
for (const net of ['GND','24V_P']) {
  for (const p of await eda.pcb_PrimitivePour.getAll(net)) {
    await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { preserveSilos: false });
    const back = (await eda.pcb_PrimitivePour.getAll(net)).find(x => x.getState_PrimitiveId() === p.getState_PrimitiveId());
    const r = back.rebuildCopperRegion();
    res.push({ net, layer: p.getState_Layer(), silos: back.getState_PreserveSilos(), ok: !!(await r) });
  }
}
return res;
