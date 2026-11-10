const h=require('./h.js');
(async()=>{
 const {browser,page}=await h.launch();
 try{
 const N=await page.evaluate(()=>NF.appInstance.T&&document.querySelectorAll('.step').length);
 console.log('steps',N);
 await page.evaluate(()=>NF.appInstance.ui.toggleMath(true));
 let bad=0;
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){ if(i===j)continue;
  await page.evaluate(i=>NF.appInstance.enterStage(i,{jump:true,fromAfar:true}),i);
  await page.evaluate(()=>NF.appInstance.fastForward(1.5));
  await page.waitForTimeout(60);
  const gl=page.locator('#narrBody .gl').first();
  let hov=false;
  if(await gl.count()){ try{await gl.hover({timeout:500});hov=true;}catch(e){} }
  const shown=await page.evaluate(()=>!document.getElementById('glCard').hidden);
  // jump through real click on step
  await page.click(`.step[data-i="${j}"]`).catch(e=>console.log('clickfail',i,j));
  await page.waitForTimeout(80);
  const s=await page.evaluate((j)=>{const a=NF.appInstance;const c=document.getElementById('glCard');
   return {i:a.T.i,card:!c.hidden,tr:NF.trace.running,ns:NF.trace.samples.length,key:!!document.querySelector('.gtrace'),traceVisible:!!(document.querySelector('.gtrace')&&document.querySelector('.gtrace').offsetParent)}},j);
  if(s.i!==j||s.card) {bad++;console.log('BAD',i,j,hov,shown,JSON.stringify(s));}
 }
 console.log('done bad',bad);
 }catch(e){console.log('ERR',e.message)}
 await browser.close();
})();
