const ids = ['e16060','e16061','e16062','e16064','e16065','e16128','e16129','e16130','e16131','e16132','e16183','e16184','e16185','e16431','e16432','e16433','e16434','e16435','e16436','e16437','e16438','e16439','e16440','e16441','e16442','e16444'];
const lines = await eda.pcb_PrimitiveLine.getAll();
const out = [];
for (const l of lines) {
  const id = l.getState_PrimitiveId();
  const suf = id.slice(-5);
  if (!ids.some(x => id.endsWith(x))) continue;
  out.push({ id, net: l.getState_Net(), x1: l.getState_StartX(), y1: l.getState_StartY(), x2: l.getState_EndX(), y2: l.getState_EndY() });
}
return out;
