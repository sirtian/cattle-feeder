// clean test pours
for (const id of ['a350156abf7cf390','83bcf031077fc206','22eb17908d1741cf']) {
  try { await eda.pcb_PrimitivePour.delete(id); } catch (e) {}
}
const areas = [
  { name: 'GND_C7',   x: -1181, y: 1746, w: 170, h: 130 },
  { name: 'GND_C34',  x: 1087, y: 2538, w: 170, h: 130 },
  { name: 'GND_C78',  x: 1706, y: -922, w: 170, h: 130 },
  { name: 'GND_C101', x: -5201, y: 2246, w: 170, h: 130 },
  { name: 'GND_U37',  x: -6450, y: 3230, w: 360, h: 300 }
];
const made = [];
for (const a of areas) {
  const poly = eda.pcb_MathPolygon.createPolygon(['R', a.x, a.y, a.w, a.h, 0, 0]);
  const p = await eda.pcb_PrimitivePour.create('GND', 1, poly);
  if (p) {
    try { await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { preserveSilos: false }); } catch (e) {}
    if (p.rebuildCopperRegion) await p.rebuildCopperRegion();
    made.push({ name: a.name, id: p.getState_PrimitiveId(), silos: p.getState_PreserveSilos() });
  }
}
return made;
