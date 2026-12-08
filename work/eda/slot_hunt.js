const out = {};
for (const [name, api] of [['Region', eda.pcb_PrimitiveRegion], ['Fill', eda.pcb_PrimitiveFill], ['Poured', eda.pcb_PrimitivePoured], ['Line', eda.pcb_PrimitiveLine], ['Arc', eda.pcb_PrimitiveArc], ['Polyline', eda.pcb_PrimitivePolyline]]) {
  try {
    const all = await api.getAll();
    for (const p of all) {
      let x = null, y = null;
      try { x = p.getState_X ? p.getState_X() : (p.getState_StartX ? p.getState_StartX() : null); y = p.getState_Y ? p.getState_Y() : (p.getState_StartY ? p.getState_StartY() : null); } catch(e) {}
      if (x === null) continue;
      if (Math.hypot(x + 6453, y - 4173) < 200) {
        const o = { type: name, id: p.getState_PrimitiveId(), x, y, layer: p.getState_Layer ? p.getState_Layer() : null };
        try { o.start = [p.getState_StartX(), p.getState_StartY(), p.getState_EndX(), p.getState_EndY()]; } catch(e) {}
        out[o.id] = o;
      }
    }
  } catch (e) { out[name] = String(e).slice(0, 80); }
}
return out;
