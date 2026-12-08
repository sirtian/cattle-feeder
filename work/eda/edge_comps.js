const comps=await eda.pcb_PrimitiveComponent.getAll();
const out=[];
for(const c of comps){
 const x=c.getState_X(),y=c.getState_Y();
 if(Math.abs(x)>6480 || Math.abs(y)>4100) out.push({d:c.getState_Designator(),x:+x.toFixed(0),y:+y.toFixed(0)});
}
return out;
