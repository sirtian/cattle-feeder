const res = [];
for (const net of ['GND','24V_P']) {
  for (const p of await eda.pcb_PrimitivePour.getAll(net)) {
    try {
      const poly = eda.pcb_MathPolygon.createPolygon(['R', 0, 0, 2*6732, 2*4370, 0, 0]);
      p.setState_ComplexPolygon(poly);
      await p.done();
      try { await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { preserveSilos: false }); } catch (e) {}
      const r = await p.rebuildCopperRegion();
      res.push({ net, layer: p.getState_Layer(), ok: !!r });
    } catch (e) { res.push({ net, err: String(e).slice(0, 120) }); }
  }
}
return res;
