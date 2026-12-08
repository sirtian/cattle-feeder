const plan=[{"net": "CLK_ADC", "comp": "U37", "num": "19", "px": -6555.9, "py": 3093.4, "vx": -6555.9, "vy": 3138.4}, {"net": "CLK_ADC", "comp": "Y3", "num": "3", "px": 4517.8, "py": 1821.6, "vx": 4517.8, "vy": 1761.6}];
const made=[];
for(const x of plan){made.push(await eda.pcb_PrimitiveLine.create(x.net,1,x.px,x.py,x.vx,x.vy,8,false));made.push(await eda.pcb_PrimitiveVia.create(x.net,x.vx,x.vy,12.2,24));}
return made.filter(Boolean).length;