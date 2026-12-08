const pts=[[-3999.4, -4214.7], [-3983.1, -4216.9], [-3703.1, -4244.9], [-3658.8, -4214.7], [-6669.4, -1644.9], [-6694.736257240092, -1831.6601402178294], [-6669.4, -2714.9]];
const vias=await eda.pcb_PrimitiveVia.getAll();
const dv=[];
for(const v of vias){if(v.getState_Net()!=='GND') continue; for(const p of pts){if(Math.abs(v.getState_X()-p[0])<1&&Math.abs(v.getState_Y()-p[1])<1){dv.push(v.getState_PrimitiveId());break;}}}
await eda.pcb_PrimitiveVia.delete(dv);
return dv.length;