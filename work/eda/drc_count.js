const ok = await eda.pcb_Drc.check(true, false, false);
const all = await eda.pcb_Drc.getAll();
return { ok, all };
