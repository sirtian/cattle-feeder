const nets = new Set(['ADS_DRDY','SPI_CS_ADC']);
const comps = await eda.sch_PrimitiveComponent.getAll();
const out = { comps: [], wires: [], attrs: [] };
for (const c of comps) {
  const t=c.getState_ComponentType();
  const net=c.getState_Net ? c.getState_Net() : '';
  const d=c.getState_Designator ? c.getState_Designator() : '';
  if (t==='part' || nets.has(net)) {
    const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
    out.comps.push({id:c.getState_PrimitiveId(), d, t, name:c.getState_Name ? c.getState_Name() : '', net, x:c.getState_X(), y:c.getState_Y(), pins: pins.map(p=>({n:p.getState_PinNumber(), x:p.getState_X(), y:p.getState_Y()}))});
  }
}
const wires = await eda.sch_PrimitiveWire.getAll();
for (const w of wires) {
  if (nets.has(w.getState_Net())) out.wires.push({id:w.getState_PrimitiveId(), net:w.getState_Net(), line:w.getState_Line()});
}
const attrs = await eda.sch_PrimitiveAttribute.getAll();
for (const a of attrs) {
  const pid=String(a.getState_ParentPrimitiveId()||'').split('-')[0];
  if (out.wires.some(w=>w.id===pid) && a.getState_X()!=null) out.attrs.push({id:a.getState_PrimitiveId(), parent:pid, key:a.getState_Key(), val:a.getState_Value(), x:a.getState_X(), y:a.getState_Y()});
}
return out;
