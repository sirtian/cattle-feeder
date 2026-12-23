const targetNets = new Set(['24V_SENSE','48V_SENSE','48V_IN']);
const comps = await eda.sch_PrimitiveComponent.getAll();
const compOut = [];
for (const c of comps) {
  const d = c.getState_Designator ? c.getState_Designator() : '';
  const t = c.getState_ComponentType();
  const net = c.getState_Net ? c.getState_Net() : '';
  if (['R4','R5','R6','R7','C7','C8','J2'].includes(d) || targetNets.has(net)) {
    compOut.push({id:c.getState_PrimitiveId(), d, t, name:c.getState_Name ? c.getState_Name() : '', net, x:c.getState_X(), y:c.getState_Y()});
  }
}
const wires = await eda.sch_PrimitiveWire.getAll();
const wireOut = [];
for (const w of wires) { if (targetNets.has(w.getState_Net())) wireOut.push({id:w.getState_PrimitiveId(), net:w.getState_Net(), line:w.getState_Line()}); }
const attrs = await eda.sch_PrimitiveAttribute.getAll();
const delIds = new Set([...compOut.map(c=>c.id), ...wireOut.map(w=>w.id)]);
const attrOut = [];
for (const a of attrs) {
  const p = String(a.getState_ParentPrimitiveId() || '').split('-')[0];
  if (delIds.has(p) && a.getState_X() != null) attrOut.push({id:a.getState_PrimitiveId(), parent:p, key:a.getState_Key(), val:a.getState_Value(), x:a.getState_X(), y:a.getState_Y()});
}
return { comps: compOut, wires: wireOut, attrs: attrOut };
