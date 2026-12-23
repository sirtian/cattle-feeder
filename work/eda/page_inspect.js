const comps = await eda.sch_PrimitiveComponent.getAll();
const out = [];
let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
for (const c of comps) {
  const x = c.getState_X(), y = c.getState_Y();
  minx=Math.min(minx,x); maxx=Math.max(maxx,x); miny=Math.min(miny,y); maxy=Math.max(maxy,y);
  out.push({ d: c.getState_Designator(), x, y, rot: c.getState_Rotation() });
}
return { n: comps.length, bbox: { minx, maxx, miny, maxy }, comps: out };
