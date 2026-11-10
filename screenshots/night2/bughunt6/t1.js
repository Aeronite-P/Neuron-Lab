const h=require('./h.js');
(async()=>{
 const {browser,page}=await h.launch();
 try{
 await page.evaluate(()=>NF.appInstance.ui.toggleMath(true));
 
 const st=await page.evaluate(()=>({i:NF.appInstance.T.i,t:NF.appInstance.T.t,mode:NF.appInstance.mode,playing:document.querySelector('#cPlay').outerHTML.slice(0,120)}));
 console.log(JSON.stringify(st));
 let last=-1,n=0,prevS=0,prevF=0;
 for(let k=0;k<400;k++){
  await page.waitForTimeout(1000);
  const s=await page.evaluate(()=>{const a=NF.appInstance;return {i:a.T.i,t:+a.T.t.toFixed(1),rc:a.ui.isRecap(),V:a.MS.V,run:NF.trace.running,ns:NF.trace.samples.length,fr:NF.trace.frames,math:!!document.querySelector('#math.open, .math-open, body.math-on')}});
  if(k%5==0||s.i!==last) {console.log(k,JSON.stringify(s)); await page.screenshot({path:`t1_${String(k).padStart(3,'0')}.jpg`,type:'jpeg',quality:50});}
  if(s.i!==last)last=s.i;
  if(s.rc){console.log('recap at',k);break;}
 }
 await page.screenshot({path:'t1_recap.jpg'});
 const btns=await page.evaluate(()=>[...document.querySelectorAll('#recap button')].map(b=>b.textContent.trim()));
 console.log(btns);
 }catch(e){console.log('ERR',e.message)}
 await browser.close();
})();
