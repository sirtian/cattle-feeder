const comps0 = await eda.sch_PrimitiveComponent.getAll();
if (comps0.some(c => c.getState_Designator() === 'C102')) return { exists: true };
const nc = await eda.sch_PrimitiveComponent.create(
  { libraryUuid: '0819f05c4eef4c71ace90d822a990e87', uuid: 'f4744ff7405a46a48e360c2c6fadeca3' },
  540, 510, undefined, 0, false, true, true
);
if (!nc) return { created: false };
await eda.sch_PrimitiveComponent.modify(nc.getState_PrimitiveId(), { designator: 'C102' });
const back = (await eda.sch_PrimitiveComponent.getAll()).find(z => z.getState_PrimitiveId() === nc.getState_PrimitiveId());
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(nc.getState_PrimitiveId());
const out = { created: true, id: nc.getState_PrimitiveId(), x: back.getState_X(), y: back.getState_Y(), rot: back.getState_Rotation(), name: back.getState_Name ? back.getState_Name() : null, pins: [] };
for (const p of pins) { const o = {}; for (const k of ['PinNumber','PinName','X','Y','Rotation']) { try { const f = p['getState_'+k]; if (typeof f === 'function') o[k] = f.call(p); } catch(e) {} } out.pins.push(o); }
return out;
