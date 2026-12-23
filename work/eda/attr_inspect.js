const all = await eda.sch_PrimitiveAttribute.getAll();
const out = [];
for (const a of all) {
  let x=null,y=null;
  try { x=a.getState_X(); y=a.getState_Y(); } catch(e) {}
  if (x===null) continue;
  if (Math.abs(x-465)<25 && Math.abs(y-420)<35) {
    const o = { x, y };
    for (const k of ['Text','Value','Name','Key','Type','Rotation','Color','FontSize','IsHidden','Visible']) {
      try { const f=a['getState_'+k]; if(typeof f==='function'){ const v=f.call(a); o[k]=(v&&typeof v==='object')?JSON.stringify(v).slice(0,100):v; } } catch(e) {}
    }
    out.push(o);
  }
}
return out;
