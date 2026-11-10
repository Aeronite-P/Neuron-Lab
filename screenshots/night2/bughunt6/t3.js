const h=require('./h.js');
(async()=>{
 const {browser,page}=await h.launch();
 const ev=(f,...a)=>page.evaluate(f,...a);
 try{
 await ev(()=>NF.appInstance.ui.toggleMath(true));
 const ids=['race','refract','rate','drugs','ms','dendrite','kplus','energy','noise'];
 for(const id of ids){
  await ev(id=>NF.appInstance.enterScenario(id),id);
  await page.waitForTimeout(700);
  const info=await ev(()=>{const a=NF.appInstance;const tr=document.querySelector('.gtrace');const m=document.getElementById('math');
    return {mode:a.mode,active:a.explore.active,trace:!!(tr&&tr.offsetParent),run:NF.trace.running,mathOpen:m.classList.contains('open'),ctl:[...document.querySelectorAll('#scenarioControls button')].map(b=>b.textContent.trim()),ranges:document.querySelectorAll('#scenarioControls input[type=range]').length,V:a.explore.MS&&a.explore.MS.V}});
  console.log(id,JSON.stringify(info));
  // click every button, move every range
  const btns=page.locator('#scenarioControls button');const n=await btns.count();
  for(let k=0;k<n;k++){ await btns.nth(k).click({timeout:1500,force:true}).catch(e=>console.log(id,'btnfail',k,e.message.slice(0,60))); await page.waitForTimeout(150);}
  const rg=page.locator('#scenarioControls input[type=range]');const rn=await rg.count();
  for(let k=0;k<rn;k++){ for(const v of [0,0.5,1]){ await rg.nth(k).evaluate((el,v)=>{el.value=el.min?(+el.min+(el.max-el.min)*v):v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},v); await page.waitForTimeout(120);} }
  await ev(()=>NF.appInstance.fastForward(3));
  const post=await ev(()=>{const a=NF.appInstance;return {V:a.explore.MS&&a.explore.MS.V,ok:isFinite(a.explore.MS?a.explore.MS.V:0),cam:[a.ctx.camera.position.x,a.ctx.camera.position.y,a.ctx.camera.position.z].every(isFinite)}});
  console.log(' post',JSON.stringify(post));
  await page.screenshot({path:`t3_${id}.jpg`,type:'jpeg',quality:50});
 }
 // presenter inside explore with Math open
 await ev(()=>NF.appInstance.enterScenario('refract'));
 await page.waitForTimeout(500);
 await ev(()=>NF.appInstance.ui.togglePresenter(true));
 await page.waitForTimeout(800);
 const f1=await ev(()=>({run:NF.trace.running,fr:NF.trace.frames,mathVis:!!document.getElementById('math').offsetParent,cls:document.getElementById('math').className}));
 await page.waitForTimeout(1500);
 const f2=await ev(()=>({run:NF.trace.running,fr:NF.trace.frames}));
 console.log('presenter in explore',JSON.stringify(f1),JSON.stringify(f2));
 await ev(()=>NF.appInstance.ui.togglePresenter(false));
 // myths
 const nm=await ev(()=>NF.TEXT.myths.length);
 for(let k=0;k<nm;k++){
  await ev(()=>{const a=NF.appInstance;if(a.mode!=='tour')a.exitScenario();a.ui.openMenu('myths');});
  await page.waitForTimeout(300);
  await page.locator('#myths .myth button, #mythList button').nth(k).click({timeout:2000}).catch(e=>console.log('mythfail',k,e.message.slice(0,80)));
  await page.waitForTimeout(500);
  const m=await ev(()=>{const a=NF.appInstance;return {mode:a.mode,act:a.explore.active,i:a.T.i,menus:[...document.querySelectorAll('#settings,#explore,#help,#myths')].filter(e=>e.classList.contains('open')||e.offsetParent).map(e=>e.id),focus:document.activeElement.tagName+'#'+document.activeElement.id}});
  console.log('myth',k,JSON.stringify(m));
 }
 await page.click('#backToTour').catch(e=>console.log('back fail'));
 console.log('after back',await ev(()=>NF.appInstance.mode));
 }catch(e){console.log('ERR',e.message)}
 await browser.close();
})();
