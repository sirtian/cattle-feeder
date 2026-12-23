const tests = [[465,420,475,420],[465,420,465,415],[465,420,470,420],[465,420,480,425],[480,420,465,420]];
const res = [];
for (const pts of tests) {
  try {
    const w = await eda.sch_PrimitiveWire.create(pts, 'VC');
    res.push({ pts, ok: !!w, id: w && w.getState_PrimitiveId ? w.getState_PrimitiveId() : null });
  } catch (e) { res.push({ pts, err: String(e).slice(0,80) }); }
}
return res;
