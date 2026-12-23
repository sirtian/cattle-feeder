const out = {};
const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === 'ec3293e4b6914afd');
const line = [220,175,255,175,220,140,220,175];
try {
  const r = await eda.sch_PrimitiveWire.modify(w, {line});
  if (r && r.done && r !== w) { try { await r.done(); } catch(e) { out.doneErr = String(e).slice(0,100); } }
  out.res = r ? { id: r.getState_PrimitiveId ? r.getState_PrimitiveId() : null, line: r.getState_Line ? r.getState_Line() : null, same: r === w } : r;
} catch(e) { out.err = String(e).slice(0,200); }
out.after = w.getState_Line ? w.getState_Line() : null;
const wires2 = await eda.sch_PrimitiveWire.getAll();
const w2 = wires2.find(x => x.getState_PrimitiveId() === 'ec3293e4b6914afd');
out.after2 = w2 ? w2.getState_Line() : null;
return out;
