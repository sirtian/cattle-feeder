const p=[{"d": "R44", "x": -6103.36, "y": -3806.61}, {"d": "R52", "x": -6627.36, "y": -4284.26}, {"d": "R47", "x": -5955.51, "y": -3812.42}];
const comps=await eda.pcb_PrimitiveComponent.getAll();
for(const q of p){const c=comps.find(x=>x.getState_Designator()===q.d); if(c) await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(),{x:q.x,y:q.y});}
return p.length;