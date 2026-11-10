const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 const m=()=>page.evaluate(()=>({heap:performance.memory&&Math.round(performance.memory.usedJSHeapSize/1e6),dom:document.querySelectorAll('*').length,trace:NF.trace&&NF.trace.samples&&NF.trace.samples.length,tags:document.querySelectorAll('.ion-tag, .tag, [class*=tag]').length,i:NF.appInstance.T.i,recap:NF.appInstance.ui.isRecap(),fps:Math.round(NF.appInstance.fps.value)}));
 await page.keyboard.press('m');
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(0,{jump:true,fromAfar:true});a.setPlaying(true)});
 console.log('start',JSON.stringify(await m()));
 // real-time 20s
 await page.waitForTimeout(20000);console.log('after 20s real',JSON.stringify(await m()));
 let maxTrace=0,maxTags=0;
 for(let tour=1;tour<=3;tour++){
  let steps=0;
  while(steps<2000){
   await page.evaluate(()=>NF.appInstance.fastForward(1));steps++;
   const s=await page.evaluate(()=>({r:NF.appInstance.ui.isRecap(),t:NF.trace.samples.length,g:document.querySelectorAll('[class*=tag]').length}));
   maxTrace=Math.max(maxTrace,s.t);maxTags=Math.max(maxTags,s.g);
   if(s.r)break;
  }
  console.log('tour',tour,'steps',steps,JSON.stringify(await m()));
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(0,{jump:true,fromAfar:true});a.setPlaying(true)});
  await page.waitForTimeout(300);
  await page.evaluate(()=>{if(window.gc)gc()});
 }
 console.log('maxTrace',maxTrace,'maxTags',maxTags);
 // Fire again continuous x tours
 for(let n=0;n<3;n++){await page.click('#cFire');for(let k=0;k<60;k++)await page.evaluate(()=>NF.appInstance.fastForward(1));}
 console.log('end',JSON.stringify(await m()));
 await browser.close();
})();
