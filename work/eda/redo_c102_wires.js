// delete existing VC and 24V_P wires merged with C102
const del = ['d1ae9ac6eaa812b5','3d92cec2a0a14ee9'];
let dr = null;
try { dr = await eda.sch_PrimitiveWire.delete(del); } catch (e) { return { delErr: String(e).slice(0,100) }; }
// create clean VC wire as one polyline
let wv = null, w24 = null, err = null;
try { wv = await eda.sch_PrimitiveWire.create([465,420, 480,420, 480,510, 520,510], 'VC'); } catch (e) { err = 'VC:' + String(e).slice(0,80); }
try { w24 = await eda.sch_PrimitiveWire.create([465,440, 470,440, 470,490, 460,490, 460,520, 560,520, 560,510], '24V_P'); } catch (e) { err = (err||'') + ' 24V:' + String(e).slice(0,80); }
const ws = await eda.sch_PrimitiveWire.getAll();
const vcw = ws.filter(w => w.getState_Net() === 'VC').map(w => ({ id: w.getState_PrimitiveId(), line: w.getState_Line() }));
const w24w = ws.filter(w => w.getState_Net() === '24V_P').map(w => ({ id: w.getState_PrimitiveId(), line: w.getState_Line() }));
return { del: dr, err, vc: vcw, p24: w24w };
