const comps = await eda.pcb_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_Designator() === 'J12');
const before = (await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId())).map(p => ({ num: String(p.getState_Number ? p.getState_Number() : p.getState_PadNumber()), x: p.getState_X(), y: p.getState_Y() }));
const ox = c.getState_X(), oy = c.getState_Y();
await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(), { rotation: 90 });
const c2 = (await eda.pcb_PrimitiveComponent.getAll()).find(x => x.getState_Designator() === 'J12');
const after = (await eda.pcb_PrimitiveComponent.getAllPinsByPrimitiveId(c2.getState_PrimitiveId())).map(p => ({ num: String(p.getState_Number ? p.getState_Number() : p.getState_PadNumber()), x: p.getState_X(), y: p.getState_Y() }));
await eda.pcb_PrimitiveComponent.modify(c2.getState_PrimitiveId(), { rotation: 180 });
return { ox, oy, before: before.map(p => ({ num: p.num, dx: +(p.x-ox).toFixed(1), dy: +(p.y-oy).toFixed(1) })), after: after.map(p => ({ num: p.num, dx: +(p.x-ox).toFixed(1), dy: +(p.y-oy).toFixed(1) })) };
