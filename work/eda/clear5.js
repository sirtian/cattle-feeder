const nets = ['BMS_RX','BMS_TX','CHG_RX','CHG_TX','CLK_SC'];
const lines = await eda.pcb_PrimitiveLine.getAll();
const delL = lines.filter(l => nets.includes(l.getState_Net())).map(l => l.getState_PrimitiveId());
if (delL.length) await eda.pcb_PrimitiveLine.delete(delL);
const vias = await eda.pcb_PrimitiveVia.getAll();
const delV = vias.filter(v => nets.includes(v.getState_Net())).map(v => v.getState_PrimitiveId());
if (delV.length) await eda.pcb_PrimitiveVia.delete(delV);
return { delL: delL.length, delV: delV.length };
