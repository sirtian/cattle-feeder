const out = {};
try { out.netApi = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.sch_Net)); } catch(e) {}
try {
  const nets = await eda.sch_Net.getAll();
  const arr = Array.isArray(nets) ? nets : [];
  out.n = arr.length;
  out.sample = arr.slice(0,2).map(n => { const o = {}; for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(n)).filter(k=>k.startsWith('getState_'))) { try { o[k] = n[k](); } catch(e) {} } return o; });
  out.hits = arr.filter(n => { const nm = n.getState_Name ? n.getState_Name() : (n.getState_Net ? n.getState_Net() : ''); return String(nm).indexOf('VC')>=0 || String(nm).indexOf('1N7')>=0 || String(nm)==='24V_P'; }).map(n => { const o = {}; for (const k of ['Name','Net','PrimitiveId','Pins'].map(k2=>'getState_'+k2)) { try { if (typeof n[k]==='function') o[k]=n[k](); } catch(e) { o[k]='ERR'; } } return o; }).slice(0,10);
} catch(e) { out.err = String(e).slice(0,150); }
return out;
