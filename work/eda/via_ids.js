const suf=['e11652','e11654','e11656','e11658','e11659','e11983'];
const vias=await eda.pcb_PrimitiveVia.getAll();
const out=[];
for(const v of vias){const id=v.getState_PrimitiveId(); for(const s of suf){if(id.endsWith(s)){out.push({suffix:s,id,x:v.getState_X(),y:v.getState_Y(),net:v.getState_Net()});break;}}}
return out;
