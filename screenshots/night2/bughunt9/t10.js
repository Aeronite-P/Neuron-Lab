const {launch}=require('./h.js');
const { chromium } = require('/Users/aeronite/Personal Projects/neuron-firing/tools/node_modules/playwright-core');
(async()=>{
 // 7: combined settings
 let {browser,page}=await launch();
 await page.evaluate(()=>{const a=NF.appInstance;a.setGraphics('balanced');NF.settings.reduceMotion=true;document.body.classList.add('reduce-motion');});
 await page.click('#btnSettings');await page.click('#tMotion');await page.keyboard.press('Escape');
 console.log('rm',await page.evaluate(()=>NF.settings.reduceMotion));
 await page.keyboard.press('l');await page.click('#narrCollapse');
 console.log(await page.evaluate(()=>({rm:NF.settings.reduceMotion,labels:NF.settings.labels,g:NF.appInstance.gfx,body:document.body.className})));
 let seen=[];
 for(let i=0;i<10;i++){
  await page.evaluate((i)=>{const a=NF.appInstance;a.enterStage(i,{jump:true,fromAfar:true});a.fastForward(8)},i);
  await page.waitForTimeout(350);
  const s=await page.evaluate(()=>{const lab=[...document.querySelectorAll('.label, .lbl, [class*=label]')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&cs.opacity>0.05&&cs.visibility!=='hidden'}).map(e=>e.className+':'+e.textContent.trim().slice(0,12));
   return{i:NF.appInstance.T.i,labs:lab.slice(0,5),title:document.getElementById('narrTitle')&&document.getElementById('narrTitle').textContent,step:document.querySelector('.step.current')&&document.querySelector('.step.current').dataset.i,nan:isNaN(NF.appInstance.MS.V)}});
  console.log(JSON.stringify(s));
  if(i===3||i===8)await page.screenshot({path:'combo_'+i+'.png'});
 }
 for(const id of ['race','refract','rate','drugs','noise']){try{await page.evaluate((id)=>NF.appInstance.enterScenario(id),id);await page.waitForTimeout(400);console.log(id,await page.evaluate(()=>({mode:NF.appInstance.mode,nan:isNaN(NF.appInstance.MS.V)})));await page.evaluate(()=>NF.appInstance.exitScenario());}catch(e){console.log('scn err',id,e.message.split('\n')[0])}}
 await page.screenshot({path:'combo_end.png'});
 await browser.close();
 // 8 offline reload loop
 const b2=await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
 const ctx=await b2.newContext({viewport:{width:1440,height:900}});
 const p=await ctx.newPage();
 p.on('console', m => { if (m.type()==='error'||m.type()==='warning') console.log('CONSOLE', m.type(), m.text()); });
 p.on('pageerror', e => console.log('PAGEERROR', e.message));
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))r.continue();else r.abort();});
 for(let n=0;n<5;n++){
  const t0=Date.now();
  await p.goto('file:///Users/aeronite/Personal Projects/neuron-firing/index.html');
  await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T);
  const dt=Date.now()-t0;
  const m1=await p.evaluate(()=>{const l=document.getElementById('loading')||document.querySelector('[id*=load]');return l?{id:l.id,op:getComputedStyle(l).opacity,disp:getComputedStyle(l).display,cls:l.className}:null});
  await p.waitForTimeout(1500);
  const m2=await p.evaluate(()=>{const l=document.getElementById('loading')||document.querySelector('[id*=load]');return l?{op:getComputedStyle(l).opacity,disp:getComputedStyle(l).display,cls:l.className,pe:getComputedStyle(l).pointerEvents}:null});
  console.log('reload',n,dt+'ms',JSON.stringify(m1),'->',JSON.stringify(m2),'fps',await p.evaluate(()=>Math.round(NF.appInstance.fps.value)));
 }
 await b2.close();
})();
