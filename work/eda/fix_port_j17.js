await eda.sch_PrimitiveComponent.delete(['edb664d97e5f4294']);
const p = await eda.sch_PrimitiveComponent.createNetPort('BI', 'EXC_5V', 960, 405, 0, false);
return { created: p ? p.getState_PrimitiveId() : null };
