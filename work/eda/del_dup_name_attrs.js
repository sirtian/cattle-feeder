const ids = ['d515c97ae58ccae7','95eedab359b88675','574a81304682c557'];
let r = null;
try { r = await eda.sch_PrimitiveAttribute.delete(ids); } catch (e) { return { err: String(e).slice(0,120) }; }
return { ok: !!r };
