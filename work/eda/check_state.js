const lines = await eda.pcb_PrimitiveLine.getAll();
let inner=0, shifted=0, clk=0;
for (const l of lines) {
  if (l.getState_Layer()===15 || l.getState_Layer()===16) inner++;
  if (l.getState_Net()==='CHG_TX' && Math.abs(l.getState_StartY()+2478)<1) shifted++;
}
const vias = await eda.pcb_PrimitiveVia.getAll();
let ain0v=0;
for (const v of vias) if (v.getState_Net()==='AIN0' && Math.abs(v.getState_X()+1872.6)<3 && Math.abs(v.getState_Y()+2447.2)<3) ain0v++;
return { tracks: lines.length, inner, shifted, ain0vias: ain0v };
