const kill=['5f450bab454a1933','90abddbd126e07bd','eeffb278153e5684','951419ceb5ecae09',
'd58ddbcb733243c4','d7cb5965afa0a652','de662d595acc05f1','f055ddee36c15527','137ca1030d2725dae21'];
const r=await eda.pcb_PrimitivePad.delete(kill);
return {deleted:r,n:kill.length};
