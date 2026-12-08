const res = [];
const pours = await eda.pcb_PrimitivePour.getAll('GND');
for (const p of pours) {
  let before = null, after = null;
  try { before = p.getState_PourFillMethod(); } catch (e) {}
  try { await eda.pcb_PrimitivePour.modify(p.getState_PrimitiveId(), { pourFillMethod: 'solid' }); } catch (e) { res.push({ id: p.getState_PrimitiveId(), err: String(e).slice(0,80) }); }
  const p2 = (await eda.pcb_PrimitivePour.getAll('GND')).find(x => x.getState_PrimitiveId() === p.getState_PrimitiveId());
  try { after = p2 && p2.getState_PourFillMethod(); } catch (e) {}
  if (p2 && p2.rebuildCopperRegion) await p2.rebuildCopperRegion();
  res.push({ id: p.getState_PrimitiveId(), before, after });
}
return res;
