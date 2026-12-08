const pours = await eda.pcb_PrimitivePour.getAll('24V_P');
const p = pours[0];
const id = p.getState_PrimitiveId();
await eda.pcb_PrimitivePour.modify(id, { preserveSilos: false });
const back = (await eda.pcb_PrimitivePour.getAll('24V_P')).find(x => x.getState_PrimitiveId() === id);
return { before: p.getState_PreserveSilos(), after: back && back.getState_PreserveSilos(), n: pours.length };
