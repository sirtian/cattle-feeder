const out = {};
// 1) add VC net port on the wire at (480,510)
try {
  const np = await eda.sch_PrimitiveComponent.createNetPort('BI', 'VC', 480, 510, 0, false);
  out.port = !!np;
} catch (e) { out.portErr = String(e).slice(0,120); }
// 2) extend 24V_P wire to existing port pin at (460,535)
try {
  const ws = await eda.sch_PrimitiveWire.getAll();
  const w = ws.find(x => { const l = x.getState_Line(); return x.getState_Net() === '24V_P' && Array.isArray(l) && l.indexOf(560) >= 0 && l.indexOf(440) >= 0; });
  if (w) {
    const line = w.getState_Line().slice();
    line.push(460,520,460,535);
    w.reset(); w.setState_Line(line); await w.done();
    out.p24 = true;
  } else out.p24 = false;
} catch (e) { out.p24Err = String(e).slice(0,120); }
return out;
