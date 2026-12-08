const nets=['BMS_RX','BMS_TX','CLK_SC','RST_SC'];
const comps=await eda.pcb_PrimitiveComponent.getAll();
const out=[];
for(const net of nets){
 for(const d of ['U40','U41','Y40','C90','R92']){
  const c=comps.find(x=>x.getState_Designator()===d); if(!c) continue;
  const ps=await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  for(const p of ps) if(p.getState_Net()===net)
   out.push({net,d,n:String(p.getState_Number?p.getState_Number():p.getState_PadNumber()),x:+p.getState_X().toFixed(0),y:+p.getState_Y().toFixed(0)});
 }
}
return out;
