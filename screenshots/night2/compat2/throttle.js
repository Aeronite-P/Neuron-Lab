const ROOT='/Users/aeronite/Personal Projects/neuron-firing';
const pw=require(ROOT+'/tools/node_modules/playwright-core');
(async()=>{const b=await pw.chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist']});
for(const rate of [20]){
const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});const p=await ctx.newPage();const msgs=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')msgs.push(m.text())});
const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+ROOT+'/index.html');await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
const t0=Date.now();const out={};
const samp=async(k)=>{const a=[];for(let i=0;i<4;i++){await p.waitForTimeout(1000);a.push(await p.evaluate(()=>NF.appInstance.fps.value.toFixed(1)+'/'+NF.appInstance.gfx.level))}out[k]=a;};
await p.evaluate(()=>NF.appInstance.enterStage(3,{jump:true,fromAfar:true,instant:true}));await samp('s4');
await p.screenshot({path:`./chrome_x${rate}_s4.png`});
await p.evaluate(()=>NF.appInstance.enterStage(8,{jump:true,fromAfar:true,instant:true}));await samp('s9');
await p.evaluate(()=>NF.appInstance.enterStage(9,{jump:true,fromAfar:true,instant:true}));await samp('s10');
await p.evaluate(()=>NF.appInstance.enterScenario('race'));await samp('race');
await p.screenshot({path:`./chrome_x${rate}_race.png`});
out.gfx=await p.evaluate(()=>({lvl:NF.appInstance.gfx.level,auto:NF.appInstance.gfx.auto,note:NF.appInstance.gfx.note,at:NF.appInstance.gfx.switchedAt}));
out.noteShown=await p.evaluate(()=>{NF.appInstance.ui.openMenu('settings');const n=document.getElementById('gfxNote');return {hidden:n.hidden,text:n.textContent,seg:[...document.querySelectorAll('#segGfx button')].map(b=>b.className+':'+b.getAttribute('aria-pressed'))}});
await p.screenshot({path:`./chrome_x${rate}_settings.png`});
console.log('rate',rate,JSON.stringify(out),JSON.stringify(msgs));await ctx.close()}
await b.close()})();
