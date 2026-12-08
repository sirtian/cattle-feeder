const plan={"vias": [{"x": -1008.8666886712605, "y": -2555.8233819629736, "for": "e36"}, {"x": -740.7, "y": -2581.2, "for": "e35"}, {"x": -6211.4, "y": 3770.248711305964, "for": "J43_6"}, {"x": -6020.3, "y": 3779.5, "for": "J43_10"}, {"x": -6598.2, "y": 3779.5, "for": "J43_13"}], "tracks": [{"layer": 1, "x1": -6376.8, "y1": 3365.4, "x2": -6366.2, "y2": 3339.4, "target": "1eb2bf"}, {"layer": 2, "x1": -1065, "y1": -2551, "x2": -1757.1, "y2": -2473.4, "target": "4540b6"}, {"layer": 1, "x1": -1020.7, "y1": -2581.2, "x2": -1008.8666886712605, "y2": -2555.8233819629736}, {"layer": 2, "x1": -1008.8666886712605, "y1": -2555.8233819629736, "x2": -1757.1, "y2": -2473.4, "target": "4540b6"}, {"layer": 2, "x1": -724.4, "y1": -2551, "x2": -367.1, "y2": -3198.5, "target": "e19a73"}, {"layer": 1, "x1": -768.7, "y1": -2581.2, "x2": -740.7, "y2": -2581.2}, {"layer": 2, "x1": -740.7, "y1": -2581.2, "x2": -367.1, "y2": -3198.5, "target": "e19a73"}, {"layer": 1, "x1": -6225.4, "y1": 3746, "x2": -6211.4, "y2": 3770.248711305964}, {"layer": 2, "x1": -6211.4, "y1": 3770.248711305964, "x2": -5670.1, "y2": 4302.4, "target": "e5f5e4"}, {"layer": 1, "x1": -6048.3, "y1": 3779.5, "x2": -6020.3, "y2": 3779.5}, {"layer": 2, "x1": -6020.3, "y1": 3779.5, "x2": -6366.2, "y2": 3339.4, "target": "1eb2bf"}, {"layer": 1, "x1": -2784.4, "y1": -1082.4, "x2": -2754.4, "y2": -1082.4, "target": "2b7e67"}, {"layer": 1, "x1": -5689.4, "y1": 4279.4, "x2": -5670.1, "y2": 4302.4, "target": "e5f5e4"}, {"layer": 1, "x1": -6048.3, "y1": 4161.4, "x2": -5670.1, "y2": 4302.4, "target": "e5f5e4"}, {"layer": 1, "x1": -6659.3, "y1": 4161.4, "x2": -5670.1, "y2": 4302.4, "target": "e5f5e4"}, {"layer": 1, "x1": -6626.2, "y1": 3779.5, "x2": -6598.2, "y2": 3779.5}, {"layer": 2, "x1": -6598.2, "y1": 3779.5, "x2": -5670.1, "y2": 4302.4, "target": "e5f5e4"}], "notes": ["U37_3 -> 1eb2bf L1 28mil", "U37_5 FAILED", "J3_1 -> 4540b6 L2 696mil", "e36 new via(-1009,-2556) -> 4540b6 L2", "J3_4 -> e19a73 L2 740mil", "e35 new via(-741,-2581) -> e19a73 L2", "J43_6 new via(-6211,3770) -> e5f5e4 L2", "J43_10 new via(-6020,3780) -> 1eb2bf L2", "U21_2 -> 2b7e67 L1 30mil", "C101_2 FAILED", "U37_17 FAILED", "C34_2 FAILED", "C7_2 FAILED", "C78_2 FAILED", "U34_9 -> e5f5e4 L1 30mil", "J43_11 -> e5f5e4 L1 404mil", "J43_12 -> e5f5e4 L1 999mil", "J43_13 new via(-6598,3780) -> e5f5e4 L2"]};

const lines = await eda.pcb_PrimitiveLine.getAll();
const del = [];
for (const t of lines) {
  if (t.getState_Net() !== 'GND') continue;
  for (const p of plan.tracks) {
    if (Math.abs(t.getState_StartX()-p.x1)<0.01 && Math.abs(t.getState_StartY()-p.y1)<0.01 && Math.abs(t.getState_EndX()-p.x2)<0.01 && Math.abs(t.getState_EndY()-p.y2)<0.01) { del.push(t.getState_PrimitiveId()); break; }
    if (Math.abs(t.getState_StartX()-p.x2)<0.01 && Math.abs(t.getState_StartY()-p.y2)<0.01 && Math.abs(t.getState_EndX()-p.x1)<0.01 && Math.abs(t.getState_EndY()-p.y1)<0.01) { del.push(t.getState_PrimitiveId()); break; }
  }
}
await eda.pcb_PrimitiveLine.delete(del);
const vias = await eda.pcb_PrimitiveVia.getAll();
const dv = [];
for (const v of vias) {
  if (v.getState_Net() !== 'GND') continue;
  for (const p of plan.vias) {
    if (Math.abs(v.getState_X()-p.x)<0.01 && Math.abs(v.getState_Y()-p.y)<0.01) { dv.push(v.getState_PrimitiveId()); break; }
  }
}
await eda.pcb_PrimitiveVia.delete(dv);
return { delTracks: del.length, delVias: dv.length };
