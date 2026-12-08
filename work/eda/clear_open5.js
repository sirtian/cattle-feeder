const nets=['AIN1','AIN3','BMS_TX','CHG_TX','MCP_DI7'];
const lines=await eda.pcb_PrimitiveLine.getAll();
const dl=lines.filter(l=>nets.includes(l.getState_Net())).map(l=>l.getState_PrimitiveId());
await eda.pcb_PrimitiveLine.delete(dl);
const vias=await eda.pcb_PrimitiveVia.getAll();
const dv=vias.filter(v=>nets.includes(v.getState_Net())).map(v=>v.getState_PrimitiveId());
await eda.pcb_PrimitiveVia.delete(dv);
return {tracks:dl.length,vias:dv.length};
