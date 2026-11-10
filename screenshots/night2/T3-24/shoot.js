const path=require('path');const PW=process.env.PW;const {chromium}=require(PW);
(async()=>{const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
for(const [w,h] of [[1024,768],[768,1024]]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await c.newPage();const errs=[];
 p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text())});p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(__dirname,'../../../index.html'));
 await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);await p.waitForTimeout(600);
 await p.evaluate(()=>{const a=NF.appInstance;a.enterStage(4,{jump:true,fromAfar:true,instant:true});a.ui.toggleMath(true);a.fastForward(3);for(let k=0;k<120;k++)NF.trace.sample(1/60,true);NF.trace.drawNow();});
 await p.waitForTimeout(800);
 const m=await p.evaluate(()=>{const r=e=>document.getElementById(e).getBoundingClientRect();const m=document.getElementById('math');const cv=m.querySelector('canvas').getBoundingClientRect();return{gap:r('controls').top-r('math').bottom,mathTop:r('math').top,canvas:[cv.width,cv.height],scroll:[m.scrollHeight,m.clientHeight]}});
 console.log(w,h,JSON.stringify(m),errs);
 await p.screenshot({path:`${__dirname}/${w}x${h}.png`});
 await p.evaluate(()=>{const m=document.getElementById('math');m.scrollTop=m.scrollHeight});await p.waitForTimeout(200);
 await p.screenshot({path:`${__dirname}/${w}x${h}_end.png`});
 await c.close();}
await b.close();})();
