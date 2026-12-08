const pts=[[-3999.4, -4214.7], [-3983.1, -4216.9], [-3703.1, -4244.9], [-3658.8, -4214.7], [-6669.4, -1644.9], [-6669.4, -2714.9]];
const vias=await eda.pcb_PrimitiveVia.getAll();
const dv=[];
for(const v of vias){for(const p of pts){if(Math.abs(v.getState_X()-p[0])<1&&Math.abs(v.getState_Y()-p[1])<1){dv.push(v.getState_PrimitiveId());break;}}}
await eda.pcb_PrimitiveVia.delete(dv);
const lines=await eda.pcb_PrimitiveLine.getAll();
const dl=[];
for(const l of lines){const x1=l.getState_StartX(),y1=l.getState_StartY(),x2=l.getState_EndX(),y2=l.getState_EndY();for(const p of pts){const e1=Math.hypot(x1-p[0],y1-p[1])<1, e2=Math.hypot(x2-p[0],y2-p[1])<1; if(e1&&e2){dl.push(l.getState_PrimitiveId());break;} }}
await eda.pcb_PrimitiveLine.delete(dl);
return {vias:dv.length,tracks:dl.length};