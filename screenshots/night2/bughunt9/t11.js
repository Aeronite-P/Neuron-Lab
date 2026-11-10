const {launch}=require('./h.js');
(async()=>{
 for(const cfg of [{vp:{width:1440,height:900},math:true},{vp:{width:1440,height:900},collapsed:true},{vp:{width:1280,height:800}},{vp:{width:1024,height:768},touch:true,math:true}]){
  const {browser,page}=await launch(cfg.vp,cfg.touch?{hasTouch:true,isMobile:false}:{});
  await page.evaluate(()=>{NF.settings.predict=true;});
  if(cfg.math)await page.evaluate(()=>NF.appInstance.ui.toggleMath(true));
  if(cfg.collapsed)await page.evaluate(()=>NF.appInstance.ui.setCollapsed(true));
  const res=[];
  for(const to of [2,4,6,8]){
   await page.evaluate((to)=>{const a=NF.appInstance;a.enterStage(to-1,{jump:true,fromAfar:true});a.setPlaying(true);a.fastForward(1)},to);
   // let real time run until card
   let got=false;for(let n=0;n<200;n++){await page.evaluate(()=>NF.appInstance.fastForward(3));await page.waitForTimeout(30);if(await page.evaluate(()=>NF.predict.pending)){got=true;break;}}
   if(!got){res.push([to,'NOCARD']);continue;}
   await page.waitForTimeout(400);
   const r=await page.evaluate(()=>{const c=document.getElementById('predict').getBoundingClientRect();const o=[];for(const id of ['narr','math','controls','topbar']){const e=document.getElementById(id);const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(r.width&&cs.opacity>0.1&&r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top)o.push(id)}return{card:[c.left,c.top,c.right,c.bottom].map(Math.round),overlaps:o,off:c.right>innerWidth||c.bottom>innerHeight||c.left<0||c.top<0}});
   if(cfg.touch){const b=await page.$('#predictChoices button:nth-child(1)');await b.tap();}else await page.click('#predictChoices button:last-child');
   await page.waitForTimeout(3100);
   const after=await page.evaluate(()=>({i:NF.appInstance.T.i,pend:NF.predict.pending,play:NF.appInstance.playing,scrim:document.getElementById('predictScrim').className}));
   res.push([to,JSON.stringify(r),JSON.stringify(after)]);
  }
  console.log(JSON.stringify(cfg),'\n',res.map(x=>x.join(' | ')).join('\n '));
  if(cfg.vp.width===1440&&cfg.math){ // reload with toggle on and jump around
   await page.reload();await page.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
   console.log('reload predict',await page.evaluate(()=>NF.settings.predict));
   for(const j of [5,2,8,0,6]){await page.evaluate((j)=>NF.appInstance.enterStage(j,{jump:true,fromAfar:true}),j);await page.keyboard.press('ArrowRight');await page.waitForTimeout(300);console.log('jump',j,await page.evaluate(()=>({i:NF.appInstance.T.i,pend:NF.predict.pending})));await page.keyboard.press('Escape');await page.waitForTimeout(200);}
   // card + help + Esc
   await page.evaluate(()=>{NF.appInstance.enterStage(1,{jump:true,fromAfar:true})});await page.keyboard.press('ArrowRight');await page.keyboard.press('?');await page.waitForTimeout(300);
   await page.keyboard.press('Escape');await page.waitForTimeout(300);
   console.log('card+help+Esc',await page.evaluate(()=>({i:NF.appInstance.T.i,pend:NF.predict.pending,help:document.getElementById('help').classList.contains('open'),scrim:document.getElementById('scrim').className,fo:document.activeElement.id||document.activeElement.className})));
  }
  await browser.close();
 }
})();
