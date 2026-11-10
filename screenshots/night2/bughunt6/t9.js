const h=require('./h.js');
(async()=>{
 const {browser,page}=await h.launch();
 const ev=(f,a)=>page.evaluate(f,a);
 await page.click('#narrCollapse'); await page.click('#cLabels');
 await page.click('#btnSettings'); await page.click('#segGfx button[data-v="balanced"]'); await page.click('#tAuto'); await page.keyboard.press('Escape');
 const snap=()=>ev(()=>({col:document.body.classList.contains('narr-collapsed')||NF.settings.collapsed,labels:NF.settings.labels,lab:document.getElementById('cLabels').className,gfx:NF.appInstance.gfx.level,auto:NF.settings.autoAdvance,ls:JSON.stringify(Object.assign({},localStorage)),bc:document.body.className,scrim:document.getElementById('scrim').className,ae:document.activeElement.tagName}));
 console.log('before',JSON.stringify(await snap()));
 await page.reload(); await page.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T); await page.waitForTimeout(2500);
 console.log('after',JSON.stringify(await snap()));
 await page.waitForTimeout(8000);
 console.log('stage after 8s',await ev(()=>NF.appInstance.T.i),'tab visible',await ev(()=>{const t=document.getElementById('narrTab');return t&&getComputedStyle(t).display}));
 await page.screenshot({path:'t9_after.jpg',type:'jpeg',quality:50});
 // presenter in tour with math open: trace
 await ev(()=>{NF.appInstance.ui.toggleMath(true);NF.appInstance.enterStage(3,{jump:true})}); await page.waitForTimeout(500);
 await page.keyboard.press('p'); await page.waitForTimeout(500);
 console.log('tour presenter trace',await ev(()=>({run:NF.trace.running,fr:NF.trace.frames})));
 await page.keyboard.press('?'); await page.waitForTimeout(300);
 console.log('help in presenter',await ev(()=>({help:document.getElementById('help').classList.contains('open'),pres:NF.appInstance.ui.isPresenter()})));
 await page.screenshot({path:'t9_pres_help.jpg',type:'jpeg',quality:50});
 await browser.close();
})();
