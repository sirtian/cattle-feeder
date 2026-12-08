const lines = await eda.pcb_PrimitiveLine.getAll();
const five = lines.filter(l => l.getState_Net() === '5V');
const ws = {};
for (const t of five) { const w = t.getState_LineWidth(); ws[w] = (ws[w] || 0) + 1; }
return { widths: ws, sample: five.slice(0,3).map(t => ({ id: t.getState_PrimitiveId(), w: t.getState_LineWidth(), layer: t.getState_Layer() })) };
