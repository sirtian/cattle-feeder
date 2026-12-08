const pts=[[-6697.4, -1744.9, -6669.4, -1744.9], [-109.5, -4244.9, -81.5, -4244.9], [-4537.4, 4280.7, -4509.4, 4280.7], [-1895, 2212.4, -1867.0, 2212.4], [-4027.4, -4214.7, -3999.4, -4214.7], [-3983.1, -4244.9, -3983.1, -4216.9], [-3731.1, -4244.9, -3703.1, -4244.9], [-3686.8, -4214.7, -3658.8, -4214.7], [-6697.4, -1644.9, -6669.4, -1644.9], [-6671.8, -1815.6, -6697.176618037026, -1803.7666886712602], [-6697.4, -3484.9, -6669.4, -3484.9], [-6697.4, -2714.9, -6669.4, -2714.9], [-6673.1, -3000.7, -6663.523435986882, -3027.0113933820053], [-6697.4, -1444.9, -6669.4, -1444.9], [-4437.4, 4280.7, -4409.4, 4280.7], [-4027.4, -4050.1, -3999.4, -4050.1], [-5537.4, -4244.9, -5509.4, -4244.9], [-2646.8, -4244.9, -2618.8, -4244.9], [-1827.4, 4280.7, -1799.4, 4280.7], [-6407.4, 4280.7, -6379.4, 4280.7], [-1343.1, -4244.9, -1315.1, -4244.9]];
const vias=await eda.pcb_PrimitiveVia.getAll();
const dv=[];
for(const v of vias){for(const p of pts){if(Math.hypot(v.getState_X()-p[2],v.getState_Y()-p[3])<1){dv.push(v.getState_PrimitiveId());break;}}}
await eda.pcb_PrimitiveVia.delete(dv);
const lines=await eda.pcb_PrimitiveLine.getAll();
const dl=[];
for(const l of lines){const x1=l.getState_StartX(),y1=l.getState_StartY(),x2=l.getState_EndX(),y2=l.getState_EndY();for(const p of pts){if((Math.abs(x1-p[0])<1&&Math.abs(y1-p[1])<1&&Math.abs(x2-p[2])<1&&Math.abs(y2-p[3])<1)||(Math.abs(x1-p[2])<1&&Math.abs(y1-p[3])<1&&Math.abs(x2-p[0])<1&&Math.abs(y2-p[1])<1)){dl.push(l.getState_PrimitiveId());break;}}}
await eda.pcb_PrimitiveLine.delete(dl);
const nets=['AIN1','AIN3','BMS_TX','CHG_TX','MCP_DI7'];
const lines2=await eda.pcb_PrimitiveLine.getAll();
const dl2=lines2.filter(l=>nets.includes(l.getState_Net())).map(l=>l.getState_PrimitiveId());
await eda.pcb_PrimitiveLine.delete(dl2);
const vias2=await eda.pcb_PrimitiveVia.getAll();
const dv2=vias2.filter(v=>nets.includes(v.getState_Net())).map(v=>v.getState_PrimitiveId());
await eda.pcb_PrimitiveVia.delete(dv2);
return {stitchVias:dv.length,stitchTracks:dl.length,openTracks:dl2.length,openVias:dv2.length};