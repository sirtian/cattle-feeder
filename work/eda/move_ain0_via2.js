const vias = await eda.pcb_PrimitiveVia.getAll();
let target = null;
for (const v of vias) {
  if (v.getState_Net() !== 'AIN0') continue;
  if (Math.abs(v.getState_X() + 1873.75) < 1.5 && Math.abs(v.getState_Y() + 2444.76) < 1.5) { target = v; break; }
}
if (!target) return { moved: false };
const x = -1858, y = -2434;
const r = await eda.pcb_PrimitiveVia.modify(target.getState_PrimitiveId(), { x, y });
return { moved: true, ok: !!r };
