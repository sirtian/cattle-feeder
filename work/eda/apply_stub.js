const plan=[{"net": "MCP_DI7", "comp": "U33", "num": "21", "px": -4775.9, "py": 4009, "vx": -4775.9, "vy": 4044}, {"net": "AIN1", "comp": "U37", "num": "7", "px": -6479.1, "py": 3365.4, "vx": -6479.1, "vy": 3400.4}];
const made=[];
for(const x of plan){made.push(await eda.pcb_PrimitiveLine.create(x.net,1,x.px,x.py,x.vx,x.vy,8,false));}
return made.filter(Boolean).length;