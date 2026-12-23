const out = { comps: [], sheets: [] };
let sheets = [];
try { sheets = await eda.sch_PrimitiveComponent.getAll(); } catch(e) {}
for (const c of sheets) {
  const type = c.getState_ComponentType ? c.getState_ComponentType() : '';
  if (type === 'sheet' || (c.getState_Designator && String(c.getState_Designator()).startsWith('Drawing'))) {
    let props = {};
    try { props = c.getState_OtherProperty(); } catch(e) {}
    out.sheets.push({ id: c.getState_PrimitiveId(), des: c.getState_Designator(), x: c.getState_X(), y: c.getState_Y(), props: typeof props === 'string' ? props.slice(0,300) : props });
  }
}
return out;
