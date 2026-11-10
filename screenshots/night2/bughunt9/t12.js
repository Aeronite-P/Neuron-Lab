const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch({width:1024,height:768},{hasTouch:true});
 await page.click('#btnSettings');await page.click('#tPredict');await page.keyboard.press('Escape');
 await page.reload();await page.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
 console.log('persisted',await page.evaluate(()=>NF.settings.predict));
 for(const j of [5,2,8,0,6,1]){await page.evaluate((j)=>NF.appInstance.enterStage(j,{jump:true,fromAfar:true}),j);await page.keyboard.press('ArrowRight');await page.waitForTimeout(300);console.log('jump',j,await page.evaluate(()=>({i:NF.appInstance.T.i,pend:NF.predict.pending})));if(j===1||j===5)await page.screenshot({path:'card1024_'+j+'.png'});await page.keyboard.press('Escape');await page.waitForTimeout(200);}
 await browser.close();
})();
