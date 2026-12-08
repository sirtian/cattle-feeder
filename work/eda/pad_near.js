const pads = await eda.pcb_PrimitivePad.getAll();
const out = [];
for (const p of pads) {
  const x = p.getState_X ? p.getState_X() : null;
  const y = p.getState_Y ? p.getState_Y() : null;
  if (x === null) continue;
  if (Math.hypot(x + 6453, y - 4173) < 200) {
    const o = { id: p.getState_PrimitiveId(), x, y, net: p.getState_Net && p.getState_Net() };
    for (const k of ['HoleWidth','HoleHeight','Width','Height','Layer','PadShape','Slot','Rotation']) { try { const f = p['getState_'+k]; if (typeof f === 'function') o[k] = f.call(p); } catch(e) {} }
    out.push(o);
  }
}
return out;
