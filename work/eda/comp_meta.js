const comps = await eda.pcb_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  let comp = null, fp = null;
  try { comp = JSON.parse(c.getState_Component()); } catch(e) {}
  try { fp = JSON.parse(c.getState_Footprint()); } catch(e) {}
  out.push({ d: c.getState_Designator(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation?c.getState_Rotation():0,
    name: comp && comp.name, fp: fp && fp.name, layer: c.getState_Layer?c.getState_Layer():1 });
}
return out;
