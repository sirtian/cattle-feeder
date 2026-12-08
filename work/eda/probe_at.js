const pts = [[960,405],[955,310],[925,385],[885,375]];
const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
for (const c of comps) {
  const x=c.getState_X ? c.getState_X() : null, y=c.getState_Y ? c.getState_Y() : null;
  if (x===null) continue;
  for (const [qx,qy] of pts) if (Math.abs(x-qx)<6 && Math.abs(y-qy)<6)
    out.push({ d:c.getState_Designator ? c.getState_Designator() : null, name:c.getState_Name ? c.getState_Name() : null, type:c.getState_ComponentType ? c.getState_ComponentType() : null, x, y });
}
return out;
