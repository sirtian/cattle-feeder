const out = {};
try {
  const names = await eda.sch_Net.getAllNetsName();
  out.names = Array.isArray(names) ? names.filter(n => String(n).indexOf('1N')>=0 || String(n)==='VC' || String(n)==='24V_P' || String(n).indexOf('VC')>=0) : names;
  for (const nm of ['VC','24V_P','$1N73','$1N74','$1N61','$1N71']) {
    try { out[nm] = await eda.sch_Net.getNet(nm); } catch(e) { out[nm] = 'ERR ' + String(e).slice(0,60); }
  }
} catch(e) { out.err = String(e).slice(0,150); }
return out;
