const want=['J18','J19','J33','J34','J35'];
const comps=await eda.sch_PrimitiveComponent.getAll();
const wires=await eda.sch_PrimitiveWire.getAll();
const out=[];
for(const d of want){
 const c=comps.find(x=>x.getState_Designator()===d); if(!c){out.push({d,missing:true});continue;}
 const ps=await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
 const p1=ps.find(p=>String(p.getState_PinNumber())==='1');
 const px=p1.getState_X(),py=p1.getState_Y();
 const hits=[];
 for(const w of wires){
  const line=w.getState_Line()||[]; const pts=[];
  for(let i=0;i+1<line.length;i+=2) pts.push([line[i],line[i+1]]);
  if(pts.some(([x,y])=>Math.abs(x-px)<8&&Math.abs(y-py)<8)) hits.push({net:w.getState_Net(),id:w.getState_PrimitiveId(),line});
 }
 out.push({d,pin:[px,py],hits});
}
return out;
