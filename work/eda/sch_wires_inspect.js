const ws = await eda.sch_PrimitiveWire.getAll();
const out = { n: ws.length, keys: ws[0] ? Object.getOwnPropertyNames(Object.getPrototypeOf(ws[0])).filter(k => k.startsWith('getState_')) : [], near: [] };
for (const w of ws) {
  let pts = null, net = null;
  try { pts = w.getState_PointArr ? w.getState_PointArr() : (w.getState_Points ? w.getState_Points() : null); } catch (e) {}
  try { net = w.getState_Net ? w.getState_Net() : null; } catch (e) {}
  if (!pts) continue;
  const s = JSON.stringify(pts);
  if (s.includes('465') || s.includes('440') || s.includes('420')) out.near.push({ net, pts });
}
out.near = out.near.slice(0, 30);
return out;
