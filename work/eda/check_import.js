const comps = await eda.pcb_PrimitiveComponent.getAll();
const want = ['U60','U61','U62','Q2','R95','R96','R97','C96','C97','C98','C99','C100','C101','U37','J17','J18','J19','J33','J34','J35'];
const out = {};
for (const d of want) {
  const c = comps.find(x => x.getState_Designator() === d);
  out[d] = c ? { x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(), fp: c.getState_Footprint ? (c.getState_Footprint()||{}).name : null } : null;
}
return { n: comps.length, out };
