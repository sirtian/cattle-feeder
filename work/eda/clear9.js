const nets=['CHG_TX','CHG_RX','CHG_A','CHG_B','RS485_TX','RS485_RX','DRV_A','DRV_B','3V3'];
const lines=await eda.pcb_PrimitiveLine.getAll();
const dl=lines.filter(l=>nets.includes(l.getState_Net())).map(l=>l.getState_PrimitiveId());
await eda.pcb_PrimitiveLine.delete(dl);
const vias=await eda.pcb_PrimitiveVia.getAll();
const dv=vias.filter(v=>nets.includes(v.getState_Net())).map(v=>v.getState_PrimitiveId());
await eda.pcb_PrimitiveVia.delete(dv);
return {tracks:dl.length,vias:dv.length};
