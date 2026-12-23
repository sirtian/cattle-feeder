const ws = await eda.sch_PrimitiveWire.getAll();
const w = ws.find(x => (x.getState_Net ? x.getState_Net() : '') === 'VC');
return { keys: Object.getOwnPropertyNames(Object.getPrototypeOf(w)) };
