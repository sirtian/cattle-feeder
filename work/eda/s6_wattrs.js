const attrs = await eda.sch_PrimitiveAttribute.getAll();
const ids = new Set(['1dc1b633546149d2','4f7d83bb212b48ee','40d3e99348634b71','dcd6c35ed021441c','cc15c7ed91294105','204ffee38061465c','ec3293e4b6914afd','51c1ed9f80fd413d','041433dab78a4703','ad42cc6e5f884c26','a97efd61829e4da5','f1d28091a9a64c36','8f7f41ff7c024b62','c1ab933df6fd4f3b','34c26d3854494cd0','fc5b5339655945bd','6ce2ca8b209c44f5','b7143416fc3f49af']);
const out = [];
for (const a of attrs) {
  const p = String(a.getState_ParentPrimitiveId() || '');
  const base = p.split('-')[0];
  if (ids.has(base) && a.getState_X() != null) out.push({ id: a.getState_PrimitiveId(), parent: p, key: a.getState_Key(), x: a.getState_X(), y: a.getState_Y() });
}
return out;
