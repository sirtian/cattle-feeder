const comps=await eda.pcb_PrimitiveComponent.getAll();
const out={};
for(const d of ['R44','R47','R52']){const c=comps.find(x=>x.getState_Designator()===d); out[d]=c?{x:c.getState_X(),y:c.getState_Y()}:null;}
const ps=await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId((await eda.pcb_PrimitivePad.getAll())[0].getState_PrimitiveId? '' : '');
return out;
