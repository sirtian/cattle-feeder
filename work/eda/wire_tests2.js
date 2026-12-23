const tests = [
  { pts: [465,420,480,420], net: 'VC_TEST' },
  { pts: [465,421,480,421], net: 'VC' },
  { pts: [464,420,480,420], net: 'VC' },
  { pts: [465,420,465,430], net: 'VC' }
];
const res = [];
for (const t of tests) {
  try { const w = await eda.sch_PrimitiveWire.create(t.pts, t.net); res.push({ t, ok: !!w, id: w && w.getState_PrimitiveId ? w.getState_PrimitiveId() : null }); }
  catch (e) { res.push({ t, err: String(e).slice(0,100) }); }
}
return res;
