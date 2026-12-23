const out = {};
try { out.src = eda.sch_PrimitiveWire.modify.toString().slice(0, 600); } catch(e) { out.srcErr = String(e); }
try { out.srcCreate = eda.sch_PrimitiveWire.create.toString().slice(0, 600); } catch(e) {}
const line = [220,175,255,175,220,140,220,175];
for (const arg of [{line}, line]) {
  try { const r = await eda.sch_PrimitiveWire.modify('ec3293e4b6914afd', arg); out['res_' + (Array.isArray(arg)?'arr':'obj')] = r; } catch(e) { out['err_' + (Array.isArray(arg)?'arr':'obj')] = String(e).slice(0,200); }
}
const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === 'ec3293e4b6914afd');
out.after = w ? w.getState_Line() : null;
return out;
