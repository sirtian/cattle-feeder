const ws = await eda.sch_PrimitiveWire.getAll();
const w = ws.find(x => (x.getState_Net ? x.getState_Net() : '') === 'VC');
if (!w) return { found: false };
const id = w.getState_PrimitiveId();
try {
  w.reset();
  w.setState_Line([465,420,480,420, 480,420,480,510, 480,510,520,510]);
  await w.done();
} catch (e) {
  return { step: 'modify', err: String(e).slice(0,100), before: w.getState_Line() };
}
const ws2 = await eda.sch_PrimitiveWire.getAll();
const w2 = ws2.find(x => x.getState_PrimitiveId() === id) || ws2.find(x => x.getState_Net() === 'VC');
return { ok: true, line: w2 ? w2.getState_Line() : null, net: w2 ? w2.getState_Net() : null };
