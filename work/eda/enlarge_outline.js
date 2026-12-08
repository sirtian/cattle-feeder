const polys = await eda.pcb_PrimitivePolyline.getAll();
const board = polys.filter(p => p.getState_Layer() === 11);
const res = [];
for (const p of board) {
  const src = p.getState_Polygon().getSource();
  const scaled = src.map((v, i) => (typeof v === 'number') ? (i % 2 === 0 ? v * 1.00883 : v * 1.01369) : v);
  const poly = eda.pcb_MathPolygon.createPolygon(scaled);
  const np = await eda.pcb_PrimitivePolyline.create('', 11, poly, 0.15, false);
  res.push({ old: p.getState_PrimitiveId(), new: np.getState_PrimitiveId() });
}
await eda.pcb_PrimitivePolyline.delete(board.map(p => p.getState_PrimitiveId()));
return res;
