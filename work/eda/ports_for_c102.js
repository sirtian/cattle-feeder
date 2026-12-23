const out = {};
// delete our two wires
const wireIds = ['3f8d23a6fca94839','88189b01e7b597d6'];
try { out.delWires = await eda.sch_PrimitiveWire.delete(wireIds); } catch (e) { out.delWiresErr = String(e).slice(0,80); }
// delete VC netport(s) we created
const comps = await eda.sch_PrimitiveComponent.getAll();
const delC = [];
for (const c of comps) {
  try {
    if (c.getState_ComponentType && c.getState_ComponentType() === 'netport' && c.getState_Net && c.getState_Net() === 'VC') delC.push(c.getState_PrimitiveId());
  } catch (e) {}
}
if (delC.length) { try { out.delPorts = await eda.sch_PrimitiveComponent.delete(delC); } catch (e) { out.delPortsErr = String(e).slice(0,80); } }
// create ports at pins
const mk = async (net, x, y) => { try { const p = await eda.sch_PrimitiveComponent.createNetPort('BI', net, x, y, 0, false); return !!p; } catch (e) { return String(e).slice(0,60); } };
out.vc1 = await mk('VC', 465, 420);    // U1.4
out.vc2 = await mk('VC', 520, 510);    // C102.1
out.p24a = await mk('24V_P', 465, 440); // U1.5
out.p24b = await mk('24V_P', 560, 510); // C102.2
return out;
