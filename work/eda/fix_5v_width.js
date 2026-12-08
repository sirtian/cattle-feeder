const lines = await eda.pcb_PrimitiveLine.getAll();
const bad = lines.filter(l => l.getState_Net() === '5V' && l.getState_LineWidth() > 47.2);
const out = [];
for (const t of bad) {
  t.setState_LineWidth(46);
  const r = await t.done();
  out.push({ id: t.getState_PrimitiveId(), w: t.getState_LineWidth(), r: !!r });
}
return { fixed: out.length };
