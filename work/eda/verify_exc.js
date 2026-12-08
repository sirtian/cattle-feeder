const out = {};
const w = await eda.sch_PrimitiveWire.get(['ed4f566c4b0c44a4']);
if (w && w.length) out.wireNet = w[0].getState_Net();
const comps = await eda.sch_PrimitiveComponent.getAll();
const port = comps.find(c => c.getState_PrimitiveId() === 'edb664d97e5f4294');
out.portNet = port && port.getState_Net ? port.getState_Net() : null;
return out;
