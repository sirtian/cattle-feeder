const delPours = [];
const pours = await eda.pcb_PrimitivePour.getAll('GND');
for (const p of pours) {
  if (p.getState_Layer() === 1) delPours.push(p.getState_PrimitiveId());
}
for (const id of delPours) { try { await eda.pcb_PrimitivePour.delete(id); } catch (e) {} }
// delete the 7 local vias (created at these coordinates) plus 2 test vias
const coords = [[-1197,1705],[1086,2539],[1705,-924],[-5199,2250],[-6399,3230],[-888,-2522],[-6225,3746],[-1181.1,1746.5],[1086.8,2537.8]];
const vias = await eda.pcb_PrimitiveVia.getAll();
const delV = [];
for (const v of vias) {
  if (v.getState_Net() !== 'GND') continue;
  const x = v.getState_X(), y = v.getState_Y();
  for (const c of coords) { if (Math.abs(x-c[0]) < 0.5 && Math.abs(y-c[1]) < 0.5) { delV.push(v.getState_PrimitiveId()); break; } }
}
for (const id of delV) { try { await eda.pcb_PrimitiveVia.delete(id); } catch (e) {} }
// rebuild all pours both nets
const reb = [];
for (const net of ['GND','24V_P']) {
  for (const p of await eda.pcb_PrimitivePour.getAll(net)) { const r = await p.rebuildCopperRegion(); reb.push({ net, layer: p.getState_Layer(), ok: !!r }); }
}
return { delPours: delPours.length, delVias: delV.length, reb };
