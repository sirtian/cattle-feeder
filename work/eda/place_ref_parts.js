const pos = {
  U61:[-5750,2200], U60:[-5450,2200], U62:[-5150,2200], Q2:[-4850,2200],
  R95:[-5450,2060], R96:[-5350,2060], R97:[-5250,2060],
  C96:[-4850,2060], C97:[-4750,2060],
  C98:[-5450,2340], C99:[-5750,2340], C100:[-5750,2440], C101:[-5250,2340]
};
const comps = await eda.pcb_PrimitiveComponent.getAll();
const out=[];
for (const d of Object.keys(pos)) {
  const c = comps.find(x => x.getState_Designator() === d);
  if (!c) { out.push({d,missing:true}); continue; }
  const [x,y] = pos[d];
  await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x, y });
  out.push({d,x,y});
}
return out;
