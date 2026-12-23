const segs = [
  { net: 'VC',   pts: [465, 420, 480, 420] },
  { net: 'VC',   pts: [480, 420, 480, 510] },
  { net: 'VC',   pts: [480, 510, 520, 510] },
  { net: '24V_P', pts: [560, 510, 560, 520] },
  { net: '24V_P', pts: [560, 520, 460, 520] },
];
const out = [];
for (const s of segs) {
  try {
    const w = await eda.sch_PrimitiveWire.create(s.pts, s.net);
    out.push({ net: s.net, ok: !!w, id: w && w.getState_PrimitiveId ? w.getState_PrimitiveId() : null });
  } catch (e) { out.push({ net: s.net, err: String(e).slice(0, 120) }); }
}
return out;
