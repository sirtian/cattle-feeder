const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId('7c75f02e8df14e62');
return pins.map(p => ({ n: p.getState_PinNumber(), nc: p.getState_NoConnected() })).filter(x => ['1','3','5','7','8'].includes(String(x.n)));
