const wires = await eda.sch_PrimitiveWire.getAll();
const w = wires.find(x => x.getState_PrimitiveId() === 'c8315f461d9c47f8');
if (!w) return {err:'nf'};
w.setState_Line([1055,560,1055,525,1055,525,1015,525]);
const d = w.done(); if (d && d.then) await d;
return { line: w.getState_Line() };
