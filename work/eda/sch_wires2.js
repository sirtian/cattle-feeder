const ws = await eda.sch_PrimitiveWire.getAll();
const out = [];
for (const w of ws) {
  let line = null, net = null;
  try { line = w.getState_Line(); } catch (e) {}
  try { net = w.getState_Net(); } catch (e) {}
  if (!line) continue;
  const xs = line.filter((_, i) => i % 2 === 0), ys = line.filter((_, i) => i % 2 === 1);
  if (Math.min(...xs) < 750 && Math.max(...xs) > 350 && Math.min(...ys) < 560 && Math.max(...ys) > 330) {
    out.push({ net, line });
  }
}
return { n: ws.length, out };
