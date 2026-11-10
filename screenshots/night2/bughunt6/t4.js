const h=require('./h.js');
(async()=>{
 const {browser,page}=await h.launch();
 const ev=(f,...a)=>page.evaluate(f,...a);
 const st=()=>ev(()=>{const a=NF.appInstance;return {i:a.T.i,t:+a.T.t.toFixed(1),vis:[...a.T.visited].join(','),rd:a.T.recapDone,rc:a.ui.isRecap(),mode:a.mode,focus:document.activeElement.tagName+'#'+document.activeElement.id,pres:a.ui.isPresenter&&a.ui.isPresenter(),playing:a.playing}});
 try{
 await ev(()=>NF.appInstance.ui.toggleMath(true));
 for(let run=0;run<2;run++){
  for(let i=0;i<10;i++){ await page.click(`.step[data-i="${i}"]`); await ev(()=>NF.appInstance.fastForward(20)); await page.waitForTimeout(100);}
  await page.waitForTimeout(300);
  console.log('run',run,'end',JSON.stringify(await st()));
  await page.screenshot({path:`t4_recap${run}.jpg`,type:'jpeg',quality:60});
  if(run==0){ // P inside recap
    await page.keyboard.press('p'); await page.waitForTimeout(300);
    console.log('after P in recap',JSON.stringify(await st()));
    await page.keyboard.press('p'); await page.waitForTimeout(300);
    console.log('after P again',JSON.stringify(await st()));
  }
  if(!(await ev(()=>NF.appInstance.ui.isRecap()))) { console.log('recap not showing; reshow'); await ev(()=>NF.appInstance.ui.showRecap()); }
  // Escape closes recap?
  await page.click('#recap button:has-text("Fire again")');
  await page.waitForTimeout(500);
  console.log('after fire again',JSON.stringify(await st()));
 }
 // Explore from recap
 for(let i=0;i<10;i++){ await page.click(`.step[data-i="${i}"]`); await ev(()=>NF.appInstance.fastForward(20));}
 await page.waitForTimeout(300);
 await page.click('#recap button:has-text("Explore")'); await page.waitForTimeout(500);
 console.log('after Explore from recap',JSON.stringify(await st()), await ev(()=>[...document.querySelectorAll('#explore')].map(e=>e.className)));
 await page.keyboard.press('Escape'); await page.waitForTimeout(300);
 console.log('after esc',JSON.stringify(await st()));
 }catch(e){console.log('ERR',e.message)}
 await browser.close();
})();
