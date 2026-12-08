const pads=await eda.pcb_PrimitivePad.getAll();
const out=[];
for(const p of pads){ if(p.getState_Layer()===12 && !p.getState_Net()) out.push({id:p.getState_PrimitiveId(),x:+p.getState_X().toFixed(0),y:+p.getState_Y().toFixed(0)}); }
return out;
