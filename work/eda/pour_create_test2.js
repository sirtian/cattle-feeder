const poly = eda.pcb_MathPolygon.createPolygon(['R', -1181, 1746, 170, 130, 0, 0]);
const tries = [];
async function t(label, fn) { try { const r = await fn(); tries.push({ label, ok: true, id: r && r.getState_PrimitiveId ? r.getState_PrimitiveId() : null }); } catch (e) { tries.push({ label, ok: false, err: String(e).slice(0, 120) }); } }
await t('minimal', () => eda.pcb_PrimitivePour.create('GND', 1, poly));
await t('solid', () => eda.pcb_PrimitivePour.create('GND', 1, poly, 'solid'));
await t('inner', () => eda.pcb_PrimitivePour.create('GND', 15, poly));
return tries;
