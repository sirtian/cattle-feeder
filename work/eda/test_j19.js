const comps=await eda.sch_PrimitiveComponent.getAll();
const c=comps.find(x=>x.getState_Designator()==='J19');
if(!c) return {missing:true};
const id=c.getState_PrimitiveId();
await eda.sch_PrimitiveComponent.modify(id,{x:900,y:700});
const ps=await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
const nets={'1':'EXC_5V','2':'GND','3':'AIN0_F','4':'AIN1_F'};
const out=[];
for(const p of ps){
 const n=String(p.getState_PinNumber()); const net=nets[n];
 const px=p.getState_X(),py=p.getState_Y();
 await eda.sch_PrimitiveComponent.createNetPort('BI',net,px+30,py,0,false);
 await eda.sch_PrimitiveWire.create([px,py,px+30,py],net);
 out.push(n+':'+net);
}
return {out};
