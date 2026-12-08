const vias = await eda.pcb_PrimitiveVia.getAll();
let target = null;
for (const v of vias) {
  if (v.getState_Net() !== 'AIN0') continue;
  if (Math.abs(v.getState_X() + 1872.6) < 1 && Math.abs(v.getState_Y() + 2447.2) < 1) { target = v; break; }
}
if (!target) return { moved: false };
const x = target.getState_X() - 1.2, y = target.getState_Y() + 2.4;
const r = await eda.pcb_PrimitiveVia.modify(target.getState_PrimitiveId(), { x, y });
return { moved: true, x, y, ok: !!r };
