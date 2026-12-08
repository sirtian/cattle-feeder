const plan=[{"net": "24V_P", "comp": "C36", "num": "1", "px": -2707, "py": -2143.8, "vx": -2667.3115, "vy": -2250.6582}];
const made=[];
for(const p of plan){made.push(await eda.pcb_PrimitiveLine.create(p.net,1,p.px,p.py,p.vx,p.vy,10,false));made.push(await eda.pcb_PrimitiveVia.create(p.net,p.vx,p.vy,12.2,24));}
return made.filter(Boolean).length;