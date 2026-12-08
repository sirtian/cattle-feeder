const plan=[{"d": "C3", "x": -3378.28, "y": -3980.2}, {"d": "C36", "x": -2812.16, "y": -2143.8}];
const comps=await eda.pcb_PrimitiveComponent.getAll();
for(const p of plan){const c=comps.find(x=>x.getState_Designator()===p.d); if(c) await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(),{x:p.x,y:p.y});}
// delete vias inside U42/U43 pads (foreign net)
const u42u43=[];
for(const c of comps){const d=c.getState_Designator(); if(d==='U42'||d==='U43'){const ps=await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId()); for(const p of ps) u42u43.push(p);}}
const vias=await eda.pcb_PrimitiveVia.getAll();
const dv=[];
for(const v of vias){const x=v.getState_X(),y=v.getState_Y(); for(const p of u42u43){if(p.getState_Net()===v.getState_Net()) continue; if(Math.abs(x-p.getState_X())<30&&Math.abs(y-p.getState_Y())<45){dv.push(v.getState_PrimitiveId()); break;}}}
await eda.pcb_PrimitiveVia.delete(dv);
return {moved:plan.length, viasDel:dv.length};