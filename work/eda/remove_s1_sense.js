const out = {};
const compIds = ['a9513babec9249a6','3589e00eece046d2','ccc81e4160a34003','7694b8f362ed4220','160c4c5d84564bca','076f06fb6cca494d','61495d003fd54510','5eda84fa166e43fa','d81849a88690474d','1b2019ea5ee34b4b','4489895dc2844fb3','00cd4f1adb0640cd','89b0c7050a194cdc','c0ee8b75e14e47d1','7a40572dab9c45b3','4f54f42d29844b8e','1c225036d61e4216'];
const wireIds = ['178d4e46cbef449b','4efbedeaf6e64e44','fc4171c55e4a405a','5802f6f5c33e4a0a','99e04eb08d304ab0','77d438a20eab449a','50151e765d3543d9','844845e81f01453c','d870369af56548e1','c86432e747e7427a'];
try { out.delComps = await eda.sch_PrimitiveComponent.delete(compIds); } catch(e) { out.delCompsErr = String(e).slice(0,200); }
try { out.delWires = await eda.sch_PrimitiveWire.delete(wireIds); } catch(e) { out.delWiresErr = String(e).slice(0,200); }
const comps = await eda.sch_PrimitiveComponent.getAll();
out.remainingParts = comps.filter(c => ['R4','R5','R6','R7','C7','C8','J2'].includes(c.getState_Designator ? c.getState_Designator() : '')).length;
const wires = await eda.sch_PrimitiveWire.getAll();
out.remainingNets = [...new Set(wires.map(w => w.getState_Net()))].sort();
const attrs = await eda.sch_PrimitiveAttribute.getAll();
out.orphanAttrs = attrs.filter(a => { const p = String(a.getState_ParentPrimitiveId() || '').split('-')[0]; return [...compIds, ...wireIds].includes(p) && a.getState_X() != null; }).map(a => ({id:a.getState_PrimitiveId(), p:a.getState_ParentPrimitiveId(), key:a.getState_Key()}));
return out;
