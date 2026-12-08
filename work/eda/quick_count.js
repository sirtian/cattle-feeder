const lines = await eda.pcb_PrimitiveLine.getAll();
let five=0, i1=0, i2=0;
for (const t of lines) { if (t.getState_Net()==='3V3') five++; if (t.getState_Layer()===15) i1++; if (t.getState_Layer()===16) i2++; }
return { total: lines.length, v3v3: five, i1, i2 };
