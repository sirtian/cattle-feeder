const segs=[[-6315.5, -463.9, -6287.5, -463.9]];
const lines=await eda.pcb_PrimitiveLine.getAll();
const dl=[];
for(const l of lines){if(l.getState_Net()!=='GND') continue; const x1=l.getState_StartX(),y1=l.getState_StartY(),x2=l.getState_EndX(),y2=l.getState_EndY(); for(const s of segs){if((Math.abs(x1-s[0])<0.5&&Math.abs(y1-s[1])<0.5&&Math.abs(x2-s[2])<0.5&&Math.abs(y2-s[3])<0.5)||(Math.abs(x1-s[2])<0.5&&Math.abs(y1-s[3])<0.5&&Math.abs(x2-s[0])<0.5&&Math.abs(y2-s[1])<0.5)){dl.push(l.getState_PrimitiveId());break;}}}
await eda.pcb_PrimitiveLine.delete(dl);
return dl.length;