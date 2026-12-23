const ws = await eda.sch_PrimitiveWire.getAll();
const out = [];
for (const w of ws) {
  const id = w.getState_PrimitiveId();
  const net = w.getState_Net();
  if (id === 'd1ae9ac6eaa812b5' || id === '3d92cec2a0a14ee9') {
    const target = id === 'd1ae9ac6eaa812b5' ? 'VC' : '24V_P';
    try {
      w.reset(); w.setState_Net(target); await w.done();
      const ws2 = await eda.sch_PrimitiveWire.getAll();
      const w2 = ws2.find(x => x.getState_PrimitiveId() === id);
      out.push({ id, before: net, after: w2 ? w2.getState_Net() : null, line: w2 ? w2.getState_Line() : null });
    } catch (e) { out.push({ id, err: String(e).slice(0,120) }); }
  }
}
return out;
