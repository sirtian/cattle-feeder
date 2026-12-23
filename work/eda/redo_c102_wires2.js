const out = {};
// VC: create single segment then extend line
try {
  let w = await eda.sch_PrimitiveWire.create([465,420,480,420], 'VC');
  out.vcCreated = !!w;
  if (w) {
    w.reset();
    w.setState_Line([465,420,480,420, 480,420,480,510, 480,510,520,510]);
    await w.done();
  }
} catch (e) { out.vcErr = String(e).slice(0,120); }
// 24V_P: recreate original topology + C102 branch
try {
  let w2 = await eda.sch_PrimitiveWire.create([465,440,470,440], '24V_P');
  out.p24Created = !!w2;
  if (w2) {
    w2.reset();
    w2.setState_Line([465,440,470,440, 470,440,470,490, 470,490,460,490, 460,490,460,520, 460,520,560,520, 560,520,560,510]);
    await w2.done();
  }
} catch (e) { out.p24Err = String(e).slice(0,120); }
const ws = await eda.sch_PrimitiveWire.getAll();
out.vc = ws.filter(w => w.getState_Net() === 'VC').map(w => w.getState_Line());
out.p24 = ws.filter(w => w.getState_Net() === '24V_P').map(w => w.getState_Line());
return out;
