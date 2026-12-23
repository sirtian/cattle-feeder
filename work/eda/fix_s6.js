const out = { errs: [] };
const comps = await eda.sch_PrimitiveComponent.getAll();
const wires = await eda.sch_PrimitiveWire.getAll();
const attrs = await eda.sch_PrimitiveAttribute.getAll();

async function finish(o) { try { const d = o.done(); if (d && d.then) await d; } catch (e) { out.errs.push(String(e).slice(0, 80)); } }
async function moveComp(id, dx, dy, abs) {
  const c = comps.find(x => x.getState_PrimitiveId() === id);
  if (!c) { out.errs.push('comp nf ' + id); return; }
  c.setState_X(abs ? dx : c.getState_X() + dx);
  c.setState_Y(abs ? dy : c.getState_Y() + dy);
  await finish(c);
}
async function shiftWire(id, dx, dy) {
  const w = wires.find(x => x.getState_PrimitiveId() === id);
  if (!w) { out.errs.push('wire nf ' + id); return; }
  const ln = w.getState_Line();
  const nl = [];
  for (let i = 0; i < ln.length; i += 2) nl.push(ln[i] + dx, ln[i + 1] + dy);
  w.setState_Line(nl);
  await finish(w);
}
async function setWire(id, segs) {
  const w = wires.find(x => x.getState_PrimitiveId() === id);
  if (!w) { out.errs.push('wire nf ' + id); return; }
  w.setState_Line(segs);
  await finish(w);
}
async function setAttrPos(id, x, y) {
  const a = attrs.find(o => o.getState_PrimitiveId() === id);
  if (!a) { out.errs.push('attr nf ' + id); return; }
  a.setState_X(x); a.setState_Y(y);
  await finish(a);
}
async function shiftAttr(id, dx, dy) {
  const a = attrs.find(o => o.getState_PrimitiveId() === id);
  if (!a) { out.errs.push('attr nf ' + id); return; }
  a.setState_X(a.getState_X() + dx); a.setState_Y(a.getState_Y() + dy);
  await finish(a);
}
async function replaceXInWire(id, from, to) {
  const w = wires.find(x => x.getState_PrimitiveId() === id);
  if (!w) { out.errs.push('wire nf ' + id); return; }
  const ln = w.getState_Line();
  const nl = ln.map((v, i) => (i % 2 === 0 && v === from) ? to : v);
  w.setState_Line(nl);
  await finish(w);
}

// Group A: U41 cluster  dx=+640, dy=-240
for (const id of ['59d8da83ed540bf3','8068527695944139','21fa5552da134e42','1f339e75bfd5495e','1e6fbc5e09da4e09'])
  await moveComp(id, 640, -240);
for (const id of ['1dc1b633546149d2','4f7d83bb212b48ee','40d3e99348634b71','dcd6c35ed021441c'])
  await shiftWire(id, 640, -240);
for (const id of ['8ffbd8190dff4e68','fde2bb154d9c42e0','7fca9e7359db4ff4','2d5bdbb6dd8b4a67'])
  await shiftAttr(id, 640, -240);

// Group B: J40 cluster dx=+320
for (const id of ['bd53416a0fa9c162','5cc8d6cdde3f4da5','2c82b7f3658c456e','dfde7d7578b64608'])
  await moveComp(id, 320, 0);
for (const id of ['cc15c7ed91294105','204ffee38061465c','ec3293e4b6914afd'])
  await shiftWire(id, 320, 0);
for (const id of ['ce83ea09ebe24e64','df76c188aae14143','b0efedaff6b541a5'])
  await shiftAttr(id, 320, 0);

// U40 shift left 40
await moveComp('03c8c2cb2a90a21d', -40, 0);
for (const id of ['a97efd61829e4da5','f1d28091a9a64c36','8f7f41ff7c024b62','c1ab933df6fd4f3b','34c26d3854494cd0','fc5b5339655945bd','6ce2ca8b209c44f5','b7143416fc3f49af'])
  await replaceXInWire(id, 990, 950);
await shiftAttr('da6b079c4c2d4076', -40, 0);
await shiftAttr('e533f2de7ee54f4e', -40, 0);

// Right side nets
await moveComp('b63e15a9eb9a46db', 1135, 580, true);
await moveComp('d877a139d23d4efd', 1040, 720, true);
await moveComp('a50dd348950c42ab', 1040, 770, true);
await setWire('ad42cc6e5f884c26', [1110,615,1135,615, 1135,615,1135,580]);
await setAttrPos('9caed82c54a34c02', 1122, 598);
await setWire('51c1ed9f80fd413d', [1110,625,1125,625, 1125,625,1125,700, 1125,700,1040,700, 1040,700,1040,720]);
await setAttrPos('8380afe2c5064a4e', 1120, 670);
await setWire('041433dab78a4703', [1110,635,1140,635, 1140,635,1140,750, 1140,750,1040,750, 1040,750,1040,770]);
await setAttrPos('4c2e29d216a44f4d', 1140, 720);
return out;
