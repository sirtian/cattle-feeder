const made = [];
made.push(await eda.pcb_PrimitiveVia.create('GND', -1181.1, 1746.5, 8, 16));   // C7_2 via-in-pad 0.4mm
made.push(await eda.pcb_PrimitiveVia.create('GND', 1086.8, 2537.8, 8, 16));   // C34_2
for (const net of ['GND']) { const ps = await eda.pcb_PrimitivePour.getAll(net); for (const p of ps) { if (p.rebuildCopperRegion) await p.rebuildCopperRegion(); } }
return made.map(m => m && m.getState_PrimitiveId());
