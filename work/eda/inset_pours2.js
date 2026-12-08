const res = [];
for (const net of ['GND','24V_P']) {
  for (const p of await eda.pcb_PrimitivePour.getAll(net)) {
    const poly = eda.pcb_MathPolygon.createPolygon(['R', -6732, -4370, 13464, 8740, 0, 0]);
    p.setState_ComplexPolygon(poly);
    await p.done();
    try { await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { preserveSilos: false }); } catch (e) {}
    const r = await p.rebuildCopperRegion();
    res.push({ net, layer: p.getState_Layer(), src: p.getState_ComplexPolygon().getSource().slice(0,7), ok: !!r });
  }
}
return res;
