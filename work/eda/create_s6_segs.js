const out = { created: [], errs: [] };
const wires0 = await eda.sch_PrimitiveWire.getAll();
out.near = wires0.filter(w => { const ln=w.getState_Line()||[]; return ln.length && Math.max(...ln) < 1000 && w.getState_Net()==='GND' && Math.min(...ln.filter((v,i)=>i%2===0))>100 && Math.max(...ln.filter((v,i)=>i%2===0))<300 && Math.max(...ln.filter((v,i)=>i%2===1))<250; }).map(w=>({id:w.getState_PrimitiveId(),line:w.getState_Line(),net:w.getState_Net()}));
const segs = [
  [[605,255,585,255],'3V3'], [[585,255,585,340],'3V3'], [[585,340,565,340],'3V3'], [[685,275,705,275],'3V3'], [[705,275,705,340],'3V3'], [[705,340,585,340],'3V3'],
  [[685,245,705,245],'GND'], [[705,245,705,160],'GND'], [[705,160,575,160],'GND'], [[605,265,585,265],'GND'], [[585,265,585,160],'GND']
];
for (const [line, net] of segs) {
  try { const r = await eda.sch_PrimitiveWire.create(line, net); out.created.push({line, id: r && r.getState_PrimitiveId ? r.getState_PrimitiveId() : null}); }
  catch(e) { out.errs.push({line, err:String(e).slice(0,80)}); }
}
const wires = await eda.sch_PrimitiveWire.getAll();
out.count = wires.length;
return out;
