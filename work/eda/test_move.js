const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps.find(x => x.getState_PrimitiveId() === '9e88447e96dc471f');
const before = { x: c.getState_X(), y: c.getState_Y() };
c.setState_X(c.getState_X() - 190);
c.setState_Y(c.getState_Y() - 310);
try { const d = c.done(); if (d && d.then) await d; } catch(e) { return {err:String(e)}; }
const comps2 = await eda.sch_PrimitiveComponent.getAll();
const c2 = comps2.find(x => x.getState_PrimitiveId() === '9e88447e96dc471f');
const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId('9e88447e96dc471f');
return { before, after: { x: c2.getState_X(), y: c2.getState_Y() }, pins: pins.map(p => ({ n: p.getState_PinNumber(), x: p.getState_X(), y: p.getState_Y() })) };
