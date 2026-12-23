const res = [];
for (const pts of [[465,420,480,420],[480,420,465,420]]) {
  try {
    const w = await eda.sch_PrimitiveWire.create(pts, 'VC');
    res.push({ pts, ok: !!w, id: w && w.getState_PrimitiveId ? w.getState_PrimitiveId() : null });
    if (w) break;
  } catch (e) { res.push({ pts, err: String(e).slice(0,120) }); }
}
return res;
