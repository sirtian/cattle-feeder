const out = {};
try {
  const poly = eda.pcb_MathPolygon.createPolygon(['R', -1181, 1746, 170, 130, 0, 0]);
  out.poly = !!poly;
  out.try1 = await eda.pcb_PrimitivePour.create('GND', 1, poly, 'solid', false, 'GND_C7', 5, 10, false).then(r => ({ ok: true, id: r && r.getState_PrimitiveId() })).catch(e => ({ ok: false, err: String(e).slice(0, 200) }));
} catch (e) { out.err = String(e); }
return out;
