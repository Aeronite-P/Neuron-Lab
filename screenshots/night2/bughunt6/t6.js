const h=require('./h.js');
const rect=(sel)=>`(()=>{const e=document.querySelector('${sel}');if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]})()`;
(async()=>{
 let {browser,page}=await h.launch({vp:{width:1920,height:1080}});
 const ev=(f,a)=>page.evaluate(f,a);
 try{
 // presenter
 await page.keyboard.press('p'); await page.waitForTimeout(500);
 await page.keyboard.press('n'); await page.waitForTimeout(300);
 for(let i=0;i<10;i++){
  await ev(i=>NF.appInstance.enterStage(i,{jump:true,fromAfar:true}),i);
  await ev(()=>NF.appInstance.fastForward(3)); await page.waitForTimeout(500);
  const s=await ev(()=>{const g=id=>document.getElementById(id);const ov=(a,b)=>{const A=a.getBoundingClientRect(),B=b.getBoundingClientRect();return !(A.right<=B.left||A.left>=B.right||A.bottom<=B.top||A.top>=B.bottom)};
   return {title:g('pName').textContent,cap:g('pCaption').textContent,notes:g('pNotes').textContent.slice(0,40),notesVis:!!g('pNotes').offsetParent,narr:g('narr').offsetParent!==null&&getComputedStyle(g('narr')).display!=='none',ovNotesStrip:ov(g('pNotes'),g('pStrip')),ovTitleNotes:ov(g('pTitle'),g('pNotes')),
    ovTitleStrip:ov(g('pTitle'),g('pStrip'))}});
  console.log(i,JSON.stringify(s));
  if(i==3||i==8)await page.screenshot({path:`t6_pres${i}.jpg`,type:'jpeg',quality:55});
 }
 // idle & wake
 await page.waitForTimeout(3500);
 console.log('idle',await ev(()=>document.body.classList.contains('p-idle')),await ev(()=>getComputedStyle(document.getElementById('pStrip')).opacity));
 await page.mouse.move(500,500); await page.waitForTimeout(500);
 console.log('wake',await ev(()=>document.body.classList.contains('p-idle')),await ev(()=>getComputedStyle(document.getElementById('pStrip')).opacity));
 await page.keyboard.press('p');
 // presenter + glossary hover then P
 await page.waitForTimeout(300);
 await page.locator('#narrBody .gl').first().hover(); await page.waitForTimeout(300);
 await page.keyboard.press('p'); await page.waitForTimeout(300);
 console.log('card in presenter',await ev(()=>!document.getElementById('glCard').hidden));
 await page.keyboard.press('p');
 // Explore presenter
 await ev(()=>NF.appInstance.enterScenario('drugs')); await page.waitForTimeout(500); await page.keyboard.press('p'); await page.waitForTimeout(500);
 await page.screenshot({path:'t6_pres_explore.jpg',type:'jpeg',quality:55});
 console.log('explore pres', await ev(()=>({name:document.getElementById('pName').textContent,cap:document.getElementById('pCaption').textContent,ctl:document.getElementById('pControls').children.length})));
 await browser.close();
 // sizes
 for(const [w,hh,t] of [[1920,1080,0],[1440,900,0],[1280,800,0],[1024,768,1],[768,1024,1]]){
  ({browser,page}=await h.launch({vp:{width:w,height:hh},touch:!!t}));
  const e=(f,a)=>page.evaluate(f,a);
  const res=[];
  const shot=async(n)=>{await page.waitForTimeout(400);await page.screenshot({path:`t6_${w}_${n}.jpg`,type:'jpeg',quality:50});
    const o=await e(()=>({sx:document.documentElement.scrollWidth>innerWidth,sy:document.documentElement.scrollHeight>innerHeight,bx:document.body.scrollWidth>innerWidth}));
    // offscreen visible panels
    const off=await e(()=>[...document.querySelectorAll('.panel,#bar,#controls,#narr,#math,#recap,#help,#settings,#explore,#myths')].filter(el=>el.offsetParent&&getComputedStyle(el).visibility!=='hidden'&&+getComputedStyle(el).opacity>0.05).map(el=>{const r=el.getBoundingClientRect();return [el.id||el.className,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]}).filter(r=>r[1]<-1||r[2]<-1||r[3]>innerWidth+1||r[4]>innerHeight+1));
    console.log(w,n,JSON.stringify(o),JSON.stringify(off));};
  await page.evaluate(()=>NF.appInstance.enterStage(3,{jump:true,fromAfar:true})); await shot('stage4');
  await e(()=>NF.appInstance.ui.toggleMath(true)); await shot('math');
  await e(()=>NF.appInstance.ui.toggleMath(false));
  await page.click('#btnHelp'); await shot('help'); await page.keyboard.press('Escape');
  await page.click('#btnSettings'); await shot('settings'); await page.keyboard.press('Escape');
  await page.click('#btnExplore'); await shot('explore'); await e(()=>NF.appInstance.ui.openMenu('myths')); await shot('myths'); await page.keyboard.press('Escape');
  await e(()=>{NF.appInstance.enterScenario('drugs');NF.appInstance.ui.toggleMath(true)}); await shot('drugs_math'); await e(()=>{NF.appInstance.ui.toggleMath(false);NF.appInstance.exitScenario()});
  for(let i=0;i<10;i++){ await e(i=>NF.appInstance.enterStage(i,{jump:true,fromAfar:true}),i); await e(()=>NF.appInstance.fastForward(20)); }
  await shot('recap');
  await browser.close();
 }
 }catch(e){console.log('ERR',e.message)}
 await browser.close().catch(()=>{});
})();
