const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.evaluate(()=>{NF.settings.predict=true;});
 const snap=()=>page.evaluate(()=>{const a=NF.appInstance;const sc=document.getElementById('predictScrim');return{i:a.T.i,pend:NF.predict.pending,play:a.playing,mode:a.mode,scrim:sc.className,card:!document.getElementById('predict').hidden,pred:document.body.classList.contains('predicting'),pres:document.body.classList.contains('presenter'),recap:a.ui.isRecap(),menus:['settings','explore','help','myths'].filter(m=>document.getElementById(m).classList.contains('open')),fo:document.activeElement&&(document.activeElement.id||document.activeElement.className||document.activeElement.tagName)}});
 const bad=(tag,s)=>{ const probs=[]; if(s.pend!==s.card)probs.push('pend!=card'); if(!s.pend&&(s.scrim.includes('open')||s.pred))probs.push('orphan scrim/predicting'); if(s.pend&&s.recap)probs.push('card+recap'); if(s.fo==='BODY')probs.push('focus body'); console.log(tag,probs.length?'BAD '+probs:'ok',JSON.stringify(s)); };
 const open=async()=>{await page.evaluate(()=>{const a=NF.appInstance;NF.predict.cancel();a.ui.closeMenus();a.ui.togglePresenter&&a.ui.isPresenter()&&a.ui.togglePresenter(false);a.mode!=='tour'&&a.exitScenario();a.enterStage(1,{jump:true,fromAfar:true});a.fastForward(3)});await page.keyboard.press('ArrowRight');await page.waitForTimeout(400);};
 const acts={
  P:()=>page.keyboard.press('p'), M:()=>page.keyboard.press('m'), Q:()=>page.keyboard.press('?'),
  step:()=>page.click('.step[data-i="6"]'), restart:()=>page.click('#cRestart'), fire:()=>page.click('#cFire'),
  explore:()=>page.click('#btnExplore'), settings:()=>page.click('#btnSettings'), help:()=>page.click('#btnHelp'), play:()=>page.click('#cPlay'), next:()=>page.click('#cNext'), prev:()=>page.click('#cPrev'),
  space:()=>page.keyboard.press(' '), l:()=>page.keyboard.press('l'), right:()=>page.keyboard.press('ArrowRight'), left:()=>page.keyboard.press('ArrowLeft'), cam:()=>page.click('#cCam'),
  myths:async()=>{await page.evaluate(()=>NF.appInstance.ui.openMenu('myths'))},
  recap:()=>page.evaluate(()=>NF.appInstance.ui.showRecap()),
  scrimclick:()=>page.mouse.click(700,450),
  glossary:()=>page.evaluate(()=>{const g=document.querySelector('.gl');g&&g.focus();g&&g.click()}),
 };
 for(const k of Object.keys(acts)){
  await open(); const before=await snap(); if(!before.pend){console.log('NOCARD',k,JSON.stringify(before));continue;}
  try{await acts[k]();}catch(e){console.log('ACTERR',k,e.message.split('\n')[0]);}
  await page.waitForTimeout(3500);
  bad(k,await snap());
 }
 for(let n=0;n<3;n++){await open(); await page.evaluate(()=>NF.appInstance.ui.openMenu('myths')); await page.waitForTimeout(300); const b=(await page.$$('#myths button')); const vis=[];for(const x of b)if(await x.isVisible())vis.push(x); console.log('vis',vis.length); if(vis[n*3]) {try{await vis[n*3].click({timeout:2000});}catch(e){console.log('clickerr',e.message.split('\n')[0])}} await page.waitForTimeout(3500); bad('myth'+n,await snap());}
 await open(); for(let n=0;n<4;n++){await page.keyboard.press('ArrowRight');} await page.waitForTimeout(3500); bad('rapidRight',await snap());
 await open(); await page.keyboard.press('1');await page.keyboard.press('2');await page.keyboard.press('Escape');await page.keyboard.press('ArrowRight');await page.waitForTimeout(3500);bad('keys',await snap());
 console.log('cards in DOM',await page.evaluate(()=>document.querySelectorAll('#predict').length));
 await browser.close();
})();
