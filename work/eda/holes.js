const out = {};
try { out.holeApi = typeof eda.pcb_PrimitiveHole; } catch(e) { out.err = String(e); }
try {
  const hs = await eda.pcb_PrimitiveHole.getAll();
  out.holes = hs.map(h => ({ x: h.getState_X(), y: h.getState_Y(), d: h.getState_HoleDiameter ? h.getState_HoleDiameter() : (h.getState_Diameter ? h.getState_Diameter() : null), id: h.getState_PrimitiveId() }));
} catch(e) { out.herr = String(e); }
return out;
