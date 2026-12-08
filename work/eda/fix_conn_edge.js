const comps = await eda.pcb_PrimitiveComponent.getAll();
const j43 = comps.find(c => c.getState_Designator() === 'J43');
if (j43) await eda.pcb_PrimitiveComponent.modify(j43.getState_PrimitiveId(), { y: -520 });
// enlarge outline 0.6% around center
const polys = await eda.pcb_PrimitivePolyline.getAll();
const board = polys.filter(p => p.getState_Layer() === 11);
for (const p of board) {
  const src = p.getState_Polygon().getSource();
  const scaled = src.map((v, i) => (typeof v === 'number') ? (i % 2 === 0 ? v * 1.003 : v * 1.0046) : v);
  const poly = eda.pcb_MathPolygon.createPolygon(scaled);
  await eda.pcb_PrimitivePolyline.create('', 11, poly, 0.15, false);
  await eda.pcb_PrimitivePolyline.delete(p.getState_PrimitiveId());
}
return { j43: !!j43 };
