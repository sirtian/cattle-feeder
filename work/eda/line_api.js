const lines = await eda.pcb_PrimitiveLine.getAll();
const p = lines[0];
return Object.getOwnPropertyNames(Object.getPrototypeOf(p));
