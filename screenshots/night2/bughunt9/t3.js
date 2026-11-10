const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.evaluate(()=>{NF.settings.predict=true;});
 const snap=()=>page.evaluate(()=>{const a=NF.appInstance;const sc=document.getElementById('predictScrim');return{i:a.T.i,pend:NF.predict.pending,play:a.playing,mode:a.mode,scrim:sc.className,card:!document.getElementById('predict').hidden,pred:document.body.classList.contains('predicting'),pres:document.body.classList.contains('presenter'),recap:a.ui.isRecap(),rs:document.getElementById('recapScrim').className,fo:document.activeElement&&(document.activeElement.id||document.activeElement.className||document.activeElement.tagName)}});
 // full tour with fastForward, answering cards via keyboard
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(0,{jump:true,fromAfar:true});a.setPlaying(true);});
 let cards=[];
 for(let n=0;n<400;n++){
  await page.evaluate(()=>NF.appInstance.fastForward(2));
  await page.waitForTimeout(60);
  const s=await snap();
  if(s.pend){cards.push(s.i);await page.keyboard.press('1');await page.waitForTimeout(2700);}
  if(s.recap)break;
 }
 console.log('cards before idx(i of previous)',cards,JSON.stringify(await snap()));
 // recap shown; Fire again
 await page.click('#recapFire');await page.waitForTimeout(500);
 console.log('after fire',JSON.stringify(await snap()));
 cards=[];
 for(let n=0;n<400;n++){
  await page.evaluate(()=>NF.appInstance.fastForward(2));
  await page.waitForTimeout(60);
  const s=await snap();
  if(s.pend){cards.push(s.i);await page.click('#predictSkip');await page.waitForTimeout(300);}
  if(s.recap)break;
 }
 console.log('after fire cards',cards,JSON.stringify(await snap()));
 // recap then P
 await page.keyboard.press('p');await page.waitForTimeout(500);console.log('P in recap',JSON.stringify(await snap()));
 await page.keyboard.press('p');await page.waitForTimeout(500);console.log('P off',JSON.stringify(await snap()));
 // fire after recap with predictions: Fire again -> stage 2: next advance to 3 asks
 await page.evaluate(()=>NF.appInstance.ui.hideRecap&&NF.appInstance.ui.hideRecap());
 await page.click('#cFire');await page.waitForTimeout(300);
 for(let n=0;n<100;n++){await page.evaluate(()=>NF.appInstance.fastForward(2));await page.waitForTimeout(40);if((await snap()).pend)break;}
 console.log('fire card',JSON.stringify(await snap()));
 // P during card, then P again
 await page.keyboard.press('p');await page.waitForTimeout(500);console.log('P during card',JSON.stringify(await snap()));
 await page.keyboard.press('p');await page.waitForTimeout(500);console.log('P again',JSON.stringify(await snap()));
 // presenter on, advance through whole tour: no cards
 await page.keyboard.press('p');
 let sawCard=false;for(let n=0;n<300;n++){await page.evaluate(()=>NF.appInstance.fastForward(2));await page.waitForTimeout(30);const s=await snap();if(s.pend)sawCard=true;}
 console.log('presenter run sawCard',sawCard,JSON.stringify(await snap()));
 // exit presenter at stage 10 w/o recap; next restart & presenter toggle at a card from keyboard Esc
 await page.keyboard.press('Escape');await page.waitForTimeout(400);console.log('esc presenter',JSON.stringify(await snap()));
 // recap + card: from stage 9 (i=8) at full run with card before 9? set visited
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(6,{jump:true,fromAfar:true});a.fastForward(3);});
 await page.keyboard.press('ArrowRight');await page.waitForTimeout(300);console.log('card7?',JSON.stringify(await snap()));
 await page.evaluate(()=>{NF.appInstance.T.visited=new Set([0,1,2,3,4,5,6,7,8,9])});
 await page.waitForTimeout(100);
 // finish card (enters stage index 7), then go on to 9 with card before 9, then through
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 for(let n=0;n<300;n++){await page.evaluate(()=>NF.appInstance.fastForward(2));await page.waitForTimeout(40);const s=await snap();if(s.pend){console.log('card',s.i);await page.keyboard.press('Escape');await page.waitForTimeout(300);}if(s.recap)break;}
 console.log('end',JSON.stringify(await snap()));
 await browser.close();
})();
