const out = {};
for (const net of ['GND','24V_P']) {
  out[net] = (await eda.pcb_PrimitivePour.getAll(net)).map(p => ({ id: p.getState_PrimitiveId(), layer: p.getState_Layer(), name: p.getState_PourName && p.getState_PourName(), silos: p.getState_PreserveSilos() }));
}
return out;
