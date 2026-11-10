const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.evaluate(()=>{NF.settings.predict=true; document.getElementById('tPredict')&&0;});
 const snap=()=>page.evaluate(()=>({i:NF.appInstance.T.i,pend:NF.predict.pending,play:NF.appInstance.playing,scrim:document.getElementById('predictScrim').className,card:!document.getElementById('predict').hidden,body:document.body.className,fo:document.activeElement&&(document.activeElement.id||document.activeElement.className||document.activeElement.tagName)}));
 await page.evaluate(()=>{NF.appInstance.enterStage(0,{jump:true,fromAfar:true});NF.appInstance.setPlaying(true)});
 // answer modes per card
 const modes=['pick','skip','esc','sit'];let seen=[];let mi=0;const t0=Date.now();
 let lastI=0;
 while(Date.now()-t0<600000){
  await page.waitForTimeout(500);
  const s=await snap();
  if(s.pend){
    const m=modes[mi++%4];seen.push([s.i,m]);console.log('card before',s.i+2,m,JSON.stringify(s));
    if(m==='pick')await page.click('#predictChoices button:nth-child(2)');
    else if(m==='skip')await page.click('#predictSkip');
    else if(m==='esc')await page.keyboard.press('Escape');
    else await page.waitForTimeout(60000);
    await page.waitForTimeout(3200);
    console.log(' after',JSON.stringify(await snap()));
  }
  if(s.i===9&&await page.evaluate(()=>NF.appInstance.ui.isRecap()))break;
 }
 console.log(seen.length,'cards',JSON.stringify(seen));
 console.log(JSON.stringify(await snap()));
 await browser.close();
})();
