const comps=await eda.sch_PrimitiveComponent.getAll();
return ['J18','J19','J33','J34','J35'].map(d=>{const c=comps.find(x=>x.getState_Designator()===d); return c?{d,x:c.getState_X(),y:c.getState_Y()}:{d,missing:true};});
