const vias=[{"name": "C7", "x": -1197.0, "y": 1705.0}, {"name": "C34", "x": 1086.0, "y": 2539.0}, {"name": "C78", "x": 1705.0, "y": -924.0}, {"name": "C101", "x": -5199.0, "y": 2250.0}, {"name": "U37", "x": -6399.0, "y": 3230.0}, {"name": "J3", "x": -888.0, "y": -2522.0}, {"name": "J43", "x": -6225.0, "y": 3746.0}];
const pours=[["J3", -900, -2551, 300, 200], ["J43", -6225, 3746, 300, 240]];
const made=[];

for (const a of pours) {
  const poly = eda.pcb_MathPolygon.createPolygon(['R', a[1], a[2], a[3], a[4], 0, 0]);
  const p = await eda.pcb_PrimitivePour.create('GND', 1, poly);
  if (p) { try { await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { preserveSilos: false }); } catch(e) {} made.push(p.getState_PrimitiveId()); }
}
for (const v of vias) {
  const r = await eda.pcb_PrimitiveVia.create('GND', v.x, v.y, 12.2, 24);
  made.push(r && r.getState_PrimitiveId());
}
return { vias: vias.length, pours: pours.length, made: made.filter(Boolean).length, vlist: vias };
