const h=require('./h.js');
(async()=>{
 let {browser,page}=await h.launch();
 const ev=(f,...a)=>page.evaluate(f,...a);
 try{
 // focus return on menus
 for(const [btn,name] of [['#btnHelp','help'],['#btnSettings','settings'],['#btnExplore','explore']]){
   await page.click(btn); await page.waitForTimeout(250);
   const inside=await ev(()=>document.activeElement.tagName+'#'+document.activeElement.id+'.'+document.activeElement.className);
   await page.keyboard.press('Escape'); await page.waitForTimeout(250);
   console.log(name,'open focus',inside,'| after Esc',await ev(()=>document.activeElement.tagName+'#'+document.activeElement.id));
 }
 // keyboard open ? and Esc
 await page.keyboard.press('?'); await page.waitForTimeout(200); await page.keyboard.press('Escape');
 console.log('? Esc focus',await ev(()=>document.activeElement.tagName+'#'+document.activeElement.id), await ev(()=>document.querySelectorAll('.scrim.open,.scrim:not([hidden])').length));
 // graphics
 await page.click('#btnSettings'); await page.click('#gfxRow .seg button[data-v="balanced"]'); await page.keyboard.press('Escape');
 console.log('balanced',await ev(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto,st:NF.settings.graphics,ls:localStorage.length})));
 const views=[['stage',0],['stage',3],['stage',8],['stage',9],['scn','race'],['scn','noise']];
 for(const gfx of ['balanced','high']){
  await ev(g=>NF.appInstance.setGraphics(g,{manual:true}),gfx);
  for(const [k,v] of views){
   await ev(([k,v])=>{const a=NF.appInstance; if(a.mode!=='tour')a.exitScenario(); if(k==='stage')a.enterStage(v,{jump:true,fromAfar:true}); else a.enterScenario(v); a.fastForward(4);},[k,v]);
   await page.waitForTimeout(700);
   await page.screenshot({path:`t5_${gfx}_${k}${v}.jpg`,type:'jpeg',quality:55});
  }
  await ev(()=>{const a=NF.appInstance;if(a.mode!=='tour')a.exitScenario();});
 }
 await browser.close();
 // fallback
 ({browser,page}=await h.launch());
 await ev0(page);
 async function ev0(p){ }
 const e2=(f,...a)=>page.evaluate(f,...a);
 console.log('initial',await e2(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto,ls:JSON.stringify(Object.assign({},localStorage))})));
 await page.waitForTimeout(3500);
 await e2(()=>{window.__busy=true;(function l(){ if(!window.__busy)return; const t=performance.now(); while(performance.now()-t<40); requestAnimationFrame(l);})();});
 await page.waitForTimeout(9000);
 console.log('after busy',await e2(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto,fps:NF.appInstance.fps.value,note:NF.appInstance.gfx.note,ls:JSON.stringify(Object.assign({},localStorage)),noteShown:!document.getElementById('gfxNote').hidden,seg:[...document.querySelectorAll('#segGfx button')].map(b=>b.className+b.getAttribute('aria-pressed'))})));
 await e2(()=>{window.__busy=false});
 await page.reload(); await page.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
 console.log('after reload',await e2(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto,ls:JSON.stringify(Object.assign({},localStorage))})));
 await e2(()=>NF.appInstance.setGraphics('balanced',{manual:true}));
 await page.reload(); await page.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
 console.log('manual balanced reload',await e2(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto,ls:JSON.stringify(Object.assign({},localStorage))})));
 await e2(()=>NF.appInstance.setGraphics('high',{manual:true}));
 await page.reload(); await page.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
 console.log('manual high reload',await e2(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto})));
 await page.waitForTimeout(3500);
 await e2(()=>{window.__busy=true;(function l(){ if(!window.__busy)return; const t=performance.now(); while(performance.now()-t<40); requestAnimationFrame(l);})();});
 await page.waitForTimeout(8000);
 console.log('manual high + busy',await e2(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto})));
 }catch(e){console.log('ERR',e.message)}
 await browser.close();
})();
