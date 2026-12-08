const pours = await eda.pcb_PrimitivePour.getAll('24V_P');
if (!pours.length) return 'none';
return Object.getOwnPropertyNames(Object.getPrototypeOf(pours[0]));
