const path=require('path');const {chromium}=require(process.env.PW);
(async()=>{const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];
p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text())});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.join(__dirname,'../../../index.html'));
await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);await p.waitForTimeout(600);
for(const st of [4,6]){
 await p.evaluate(st=>{const a=NF.appInstance;a.enterStage(st-1,{jump:true,fromAfar:true,instant:true});a.ui.toggleMath(true);a.fastForward(4);for(let k=0;k<120;k++)NF.trace.sample(1/60,true);NF.trace.drawNow();},st);
 await p.waitForTimeout(600);await p.screenshot({path:`${__dirname}/stage${st}.png`});
 const r=await p.evaluate(()=>{const r=document.querySelector('#math canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
 const {execSync}=require('child_process');
 await p.screenshot({path:`${__dirname}/stage${st}_trace.png`,clip:{x:r[0]-8,y:r[1]-8,width:r[2]+16,height:r[3]+80}});
}
console.log(errs);await b.close();})();
