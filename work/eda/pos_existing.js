const comps = await eda.pcb_PrimitiveComponent.getAll();
const out = {};
for (const d of ['U37','J17','J18','J19','J33','J34','J35','U40','U41']) {
  const c = comps.find(x => x.getState_Designator() === d);
  out[d] = c ? [Math.round(c.getState_X()), Math.round(c.getState_Y())] : null;
}
return out;
