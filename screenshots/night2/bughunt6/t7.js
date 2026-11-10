const h=require('./h.js');
(async()=>{
 for(const [w,hh,t] of [[1440,900,0],[1024,768,1],[768,1024,1]]){
 const {browser,page}=await h.launch({vp:{width:w,height:hh},touch:!!t});
 const t0=Date.now();
 for(let k=0;k<12;k++){ const s=await page.evaluate(()=>({cls:document.getElementById('loading').className,op:getComputedStyle(document.getElementById('loading')).opacity,pe:getComputedStyle(document.getElementById('loading')).pointerEvents,i:NF.appInstance.T.i,fps:NF.appInstance.fps.value}));
  console.log(w,Date.now()-t0,JSON.stringify(s)); await page.waitForTimeout(1000);}
 await browser.close();}
})();
