const h=require('./h.js');
(async()=>{
 let seed=12345; const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
 const {browser,page}=await h.launch({route:true});
 const ev=(f,a)=>page.evaluate(f,a);
 const inv=async(n,act)=>{
  const s=await ev(()=>{const a=NF.appInstance;const menus=['settings','explore','help','myths'].filter(id=>document.getElementById(id).classList.contains('open'));
   const scrim=document.getElementById('scrim');const so=scrim&&scrim.classList.contains('open');
   const cam=a.ctx.camera.position;
   const V=a.mode==='tour'?a.MS.V:(a.explore.MS?a.explore.MS.V:0);
   return {menus,so,nanCam:![cam.x,cam.y,cam.z].every(isFinite),nanV:!isFinite(V),ae:document.activeElement.tagName,rc:a.ui.isRecap(),pres:a.ui.isPresenter(),mode:a.mode,gl:!document.getElementById('glCard').hidden,
     mathOpen:document.getElementById('math').classList.contains('open'),tr:NF.trace.running,
     orphanScrim: so&&menus.length===0, multi:menus.length>1, presRecap:a.ui.isPresenter()&&a.ui.isRecap(), glInPres:false}});
  if(s.nanCam||s.nanV||s.orphanScrim||s.multi||s.presRecap) console.log('INV',n,act,JSON.stringify(s));
  return s;};
 const keys=[' ','ArrowRight','ArrowLeft','r','l','m','p','n','?','Escape','f','e','1','5','0'];
 let lastAE='';
 for(let n=0;n<300;n++){
  const r=rnd(); let act='';
  try{
   if(r<0.3){ const k=keys[Math.floor(rnd()*keys.length)]; act='key '+k; await page.keyboard.press(k); }
   else if(r<0.45){ const i=Math.floor(rnd()*10); act='step '+i; await page.click(`.step[data-i="${i}"]`,{timeout:700,force:true}); }
   else if(r<0.6){ const b=['#btnExplore','#btnSettings','#btnHelp','#btnMath','#cFire','#cCam','#cLabels','#cPrev','#cNext','#cRestart','#narrCollapse','#narrTab','#backToTour','#pNotesBtn','#pExit'][Math.floor(rnd()*15)]; act='click '+b; await page.click(b,{timeout:600,force:true}); }
   else if(r<0.7){ const ids=['race','refract','rate','drugs','ms','dendrite','kplus','energy','noise']; const id=ids[Math.floor(rnd()*9)]; act='scn '+id; await ev(id=>NF.appInstance.enterScenario(id),id); }
   else if(r<0.76){ act='myth'; await ev(()=>NF.appInstance.ui.openMenu('myths')); const c=await page.locator('#mythList button').count(); await page.locator('#mythList button').nth(Math.floor(rnd()*c)).click({timeout:700}); }
   else if(r<0.82){ act='recap'; await ev(()=>NF.appInstance.ui.showRecap()); if(rnd()<0.5){ const bs=page.locator('#recap button'); const c=await bs.count(); if(c) await bs.nth(Math.floor(rnd()*c)).click({timeout:700,force:true}); } }
   else if(r<0.9){ act='explore ctl'; const bs=page.locator('#scenarioControls button'); const c=await bs.count(); if(c) await bs.nth(Math.floor(rnd()*c)).click({timeout:600,force:true}); }
   else if(r<0.95){ act='ff'; await ev(()=>NF.appInstance.fastForward(Math.random()*8)); }
   else { act='gl hover'; const g=page.locator('#narrBody .gl'); if(await g.count()) await g.first().hover({timeout:500}); }
  }catch(e){ act+=' (err '+e.message.split('\n')[0].slice(0,50)+')'; }
  await page.waitForTimeout(40);
  const s=await inv(n,act);
  if(s.ae==='BODY' && /Escape|click #btn|myth/.test(act) && lastAE!=='BODY') {}
  lastAE=s.ae;
  if(n%60==59) console.log('progress',n,JSON.stringify(s));
 }
 // settle: close everything and check consistent end state
 await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
 console.log('end',JSON.stringify(await inv(999,'end')));
 await browser.close();
})();
