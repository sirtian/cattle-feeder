const res = [];
for (const net of ['GND','24V_P']) {
  const pours = await eda.pcb_PrimitivePour.getAll(net);
  for (const p of pours) {
    const o = { net };
    for (const k of ['PrimitiveId','Layer','PreserveSilos','Net','Name','FillMode','ConnectMode','Thermal','SpokeWidth','Clearance','Priority','RuleType','IsKeepIsland','MinIslandArea']) {
      const fn = p['getState_' + k];
      if (typeof fn === 'function') { try { o[k] = fn.call(p); } catch (e) { o[k] = 'ERR'; } }
    }
    res.push(o);
  }
}
return res;
