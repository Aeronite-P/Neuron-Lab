const path=require('path'),fs=require('fs');
const ROOT='/Users/aeronite/Personal Projects/neuron-firing';
const pw=require(ROOT+'/tools/node_modules/playwright-core');
const OUT=ROOT+'/screenshots/night2/compat2/';
const name=process.argv[2];
const R={}; const log=(k,v)=>{R[k]=v;console.log(name,k,JSON.stringify(v));};
(async()=>{
 const browser=await pw[name].launch({headless:true});
 async function mk(opts){
  const ctx=await browser.newContext(Object.assign({viewport:{width:1440,height:900}},opts||{}));
  const page=await ctx.newPage(); const msgs=[];
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')msgs.push(m.type()+': '+m.text())});
  page.on('pageerror',e=>msgs.push('pageerror: '+e.message));
  const blocked=[];
  await page.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();blocked.push(u);return r.abort()});
  page.msgs=msgs;page.blocked=blocked;return page;}
 const shot=(p,n)=>p.screenshot({path:OUT+name+'_'+n+'.png'}).catch(e=>log('shotfail_'+n,e.message));
 const T=async(k,f)=>{try{log(k,await f())}catch(e){log(k,'ERR '+e.message.split('\n')[0])}};
 const url='file://'+ROOT+'/index.html';
 let p=await mk();
 await p.goto(url);
 await T('1_loading_early',async()=>{await p.waitForTimeout(500);await shot(p,'loading');return p.evaluate(()=>{const l=document.getElementById('loading');const c=l&&l.querySelector('.ld-mark circle');return {op:l&&getComputedStyle(l).opacity,dash:c&&getComputedStyle(c).strokeDashoffset,anim:c&&getComputedStyle(c).animationName}})});
 await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T,null,{timeout:30000});
 await p.waitForTimeout(2500);
 await T('1_icon',()=>p.evaluate(async()=>{const l=document.querySelector('link[rel=icon]');let ok=null;try{const r=await new Promise((res)=>{const i=new Image();i.onload=()=>res(true);i.onerror=()=>res(false);i.src=l.href;});ok=r}catch(e){}return {href:l.href,loads:ok}}));
 await T('1_loading_after',()=>p.evaluate(()=>{const l=document.getElementById('loading');return l?{op:getComputedStyle(l).opacity,disp:getComputedStyle(l).display,pe:getComputedStyle(l).pointerEvents}:'removed'}));
 // 2 glossary
 await T('2_gloss',async()=>{await p.evaluate(()=>NF.appInstance.enterStage(3,{jump:true,fromAfar:true,instant:true}));await p.waitForTimeout(1500);
  const n=await p.locator('.gl').count(); if(!n)return 'no .gl';
  const el=p.locator('.gl:visible').first(); await el.hover(); await p.waitForTimeout(500); await shot(p,'glossary');
  return p.evaluate(()=>{const c=document.getElementById('glCard');const r=c.getBoundingClientRect();return {n:document.querySelectorAll('.gl').length,op:getComputedStyle(c).opacity,show:c.classList.contains('show'),text:c.textContent.slice(0,60),r:[r.x|0,r.y|0,r.width|0,r.height|0]}})});
 await p.mouse.move(700,400);
 await T('2_words',async()=>{await p.evaluate(()=>NF.appInstance.ui.openMenu('help'));await p.waitForTimeout(500);await shot(p,'help_words');return p.evaluate(()=>({dt:document.querySelectorAll('#helpWords dt').length,vis:document.getElementById('help').getBoundingClientRect().height|0,op:getComputedStyle(document.getElementById('help')).opacity}))});
 await T('6_help_close',async()=>{await p.evaluate(()=>NF.appInstance.ui.closeMenus());await p.waitForTimeout(500);return p.evaluate(()=>{const h=document.getElementById('help');return {disp:getComputedStyle(h).display,op:getComputedStyle(h).opacity,vis:getComputedStyle(h).visibility,cls:h.className,scrim:getComputedStyle(document.getElementById('scrim')).display}})});
 // 6 menus
 for(const m of ['explore','help','settings']){
  await T('6_menu_'+m,async()=>{await p.evaluate(m=>NF.appInstance.ui.openMenu(m),m);await p.waitForTimeout(500);
    const o=await p.evaluate(m=>{const h=document.getElementById(m);const r=h.getBoundingClientRect();return {disp:getComputedStyle(h).display,op:getComputedStyle(h).opacity,tr:getComputedStyle(h).translate,h:r.height|0,scrim:getComputedStyle(document.getElementById('scrim')).display}},m);
    await shot(p,'menu_'+m);
    await p.keyboard.press('Escape');await p.waitForTimeout(500);
    const c=await p.evaluate(m=>{const h=document.getElementById(m);return {disp:getComputedStyle(h).display,op:getComputedStyle(h).opacity,scrim:getComputedStyle(document.getElementById('scrim')).display,active:document.activeElement&&document.activeElement.id}},m);
    return {open:o,closed:c}});
 }
 // support
 await T('6_support',()=>p.evaluate(()=>({startingStyle:CSS.supports('selector(:popover-open)'),allowDiscrete:CSS.supports('transition-behavior','allow-discrete'),display:CSS.supports('transition','display .1s allow-discrete'),translate:CSS.supports('translate','0 4px'),pathLength:CSS.supports('stroke-dasharray','1')})));
 await T('6_startingstyle_rule',()=>p.evaluate(()=>{let n=0;for(const s of document.styleSheets)for(const r of s.cssRules)if(r.constructor.name.indexOf('Starting')>=0||/starting-style/.test(r.cssText))n++;return n}));
 // math open/close
 await T('6_math',async()=>{await p.evaluate(()=>NF.appInstance.enterStage(3,{jump:true,fromAfar:true,instant:true}));await p.waitForTimeout(800);await p.evaluate(()=>NF.appInstance.ui.toggleMath(true));await p.waitForTimeout(500);
  const o=await p.evaluate(()=>{const m=document.getElementById('math');return {disp:getComputedStyle(m).display,op:getComputedStyle(m).opacity,w:m.getBoundingClientRect().width|0}});
  await shot(p,'math_open');await p.evaluate(()=>NF.appInstance.ui.toggleMath(false));await p.waitForTimeout(500);
  const c=await p.evaluate(()=>{const m=document.getElementById('math');return {disp:getComputedStyle(m).display,op:getComputedStyle(m).opacity}});return {o,c}});
 // 4 trace
 await T('4_trace',async()=>{await p.evaluate(()=>{const a=NF.appInstance;a.enterStage(3,{jump:true,fromAfar:true,instant:true});a.fastForward(4);a.ui.toggleMath(true)});await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{for(let k=0;k<120;k++)NF.trace.sample(1/60,true);NF.trace.drawNow();const c=document.querySelector('#math canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nz=0;for(let i=3;i<d.length;i+=4)if(d[i])nz++;return {running:NF.trace.running,samples:NF.trace.samples.length,w:c.width,h:c.height,nz,frames:NF.trace.frames}});
  await shot(p,'trace_math');
  try{const c=await p.locator('#math canvas').boundingBox();await p.screenshot({path:OUT+name+'_trace_zoom.png',clip:{x:c.x-10,y:c.y-40,width:c.width+20,height:c.height+80}})}catch(e){}
  return r});
 await T('4_trace_running_later',async()=>{await p.waitForTimeout(1500);return p.evaluate(()=>({running:NF.trace.running,frames:NF.trace.frames,samples:NF.trace.samples.length}))});
 await T('4_tea',async()=>{await p.evaluate(()=>{NF.appInstance.ui.toggleMath(false);NF.appInstance.enterScenario('drugs')});await p.waitForTimeout(1200);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#pControls button,#sceneControls button, button')].find(b=>b.textContent.trim()==='TEA');if(b)b.click();return !!b});await p.waitForTimeout(800);
  await p.evaluate(()=>NF.appInstance.ui.toggleMath(true));await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const c=document.querySelector('#math canvas');if(!c)return 'no canvas';const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nz=0;for(let i=3;i<d.length;i+=4)if(d[i])nz++;return {nz,running:NF.trace.running,samples:NF.trace.samples.length}});
  await shot(p,'explore_tea');return r});
 await p.evaluate(()=>{NF.appInstance.ui.toggleMath(false);NF.appInstance.exitScenario()});await p.waitForTimeout(800);
 // 3 recap, myths, presenter
 await T('3_recap',async()=>{await p.evaluate(()=>NF.appInstance.ui.showRecap());await p.waitForTimeout(800);await shot(p,'recap');return p.evaluate(()=>{const r=document.getElementById('recap');const b=r.getBoundingClientRect();return {op:getComputedStyle(r).opacity,disp:getComputedStyle(r).display,items:document.querySelectorAll('#recapList li').length,box:[b.x|0,b.y|0,b.width|0,b.height|0]}})});
 await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await T('3_recap_closed',()=>p.evaluate(()=>({disp:getComputedStyle(document.getElementById('recap')).display,op:getComputedStyle(document.getElementById('recap')).opacity,body:document.body.className})));
 await T('3_myths',async()=>{await p.evaluate(()=>NF.appInstance.ui.openMenu('myths'));await p.waitForTimeout(600);await shot(p,'myths');
  const n=await p.locator('#myths button:has-text("Show me")').count();
  await p.locator('#myths button:has-text("Show me")').first().click();await p.waitForTimeout(2000);await shot(p,'myths_showme');
  return p.evaluate(n=>({n,mode:NF.appInstance.mode,mythsDisp:getComputedStyle(document.getElementById('myths')).display,mythsOp:getComputedStyle(document.getElementById('myths')).opacity,body:document.body.className}),n)});
 await p.evaluate(()=>{try{NF.appInstance.exitScenario()}catch(e){}});await p.waitForTimeout(600);
 await T('3_presenter',async()=>{await p.evaluate(()=>{NF.appInstance.enterStage(4,{jump:true,fromAfar:true,instant:true})});await p.waitForTimeout(800);
  await p.keyboard.press('p');await p.waitForTimeout(900);await p.keyboard.press('n');await p.waitForTimeout(900);await shot(p,'presenter_notes');
  return p.evaluate(()=>({body:document.body.className,cap:document.getElementById('pCaption').textContent.slice(0,60),capDisp:getComputedStyle(document.getElementById('pCaption')).display,notes:document.getElementById('pNotes').textContent.slice(0,60),notesDisp:getComputedStyle(document.getElementById('pNotes')).display}))});
 await p.keyboard.press('p');await p.waitForTimeout(700);
 await T('3_presenter_exit',()=>p.evaluate(()=>document.body.className));
 // 5 prediction
 await T('5_predict',async()=>{await p.evaluate(()=>{NF.settings.predict=true;NF.appInstance.enterStage(2,{jump:true,fromAfar:true,instant:true})});await p.waitForTimeout(1200);
  await p.evaluate(()=>NF.appInstance.enterStage(NF.appInstance.T.i+1));await p.waitForTimeout(900);
  const a=await p.evaluate(()=>({pending:!!NF.predict.pending,disp:getComputedStyle(document.getElementById('predict')).display,op:getComputedStyle(document.getElementById('predict')).opacity,q:document.getElementById('predictQ').textContent.slice(0,60),choices:document.getElementById('predictChoices').children.length,i:NF.appInstance.T.i}));
  await shot(p,'predict_card');await p.keyboard.press('2');await p.waitForTimeout(900);await shot(p,'predict_reveal');
  const b=await p.evaluate(()=>({revealed:NF.predict.revealed,reveal:document.getElementById('predictReveal').textContent.slice(0,70),i:NF.appInstance.T.i,pending:!!NF.predict.pending}));
  await p.keyboard.press('Enter').catch(()=>{});await p.waitForTimeout(400);
  const btn=await p.evaluate(()=>[...document.querySelectorAll('#predict button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()));
  await p.evaluate(()=>{});
  return {a,b,btn}});
 await T('5_predict_after',async()=>{await p.waitForTimeout(1500);return p.evaluate(()=>({i:NF.appInstance.T.i,pending:!!NF.predict.pending,disp:getComputedStyle(document.getElementById('predict')).display}))});
 await p.evaluate(()=>{NF.settings.predict=false});
 // 7 graphics
 await T('7_gfx_balanced',async()=>{await p.evaluate(()=>NF.appInstance.setGraphics('balanced'));const out={};
  for(const [st,k] of [[3,'s4'],[8,'s9']]){await p.evaluate(s=>{NF.appInstance.enterStage(s,{jump:true,fromAfar:true,instant:true});NF.appInstance.fastForward(3)},st);await p.waitForTimeout(3200);await shot(p,'balanced_'+k);out[k]=await p.evaluate(()=>NF.appInstance.fps.value)}
  return out});
 await T('7_gfx_high_fps',async()=>{await p.evaluate(()=>NF.appInstance.setGraphics('high'));const out={};
  for(const [st,k] of [[3,'s4'],[9,'s10']]){await p.evaluate(s=>{NF.appInstance.enterStage(s,{jump:true,fromAfar:true,instant:true});NF.appInstance.fastForward(3)},st);await p.waitForTimeout(3200);await shot(p,'high_'+k);out[k]=await p.evaluate(()=>({fps:NF.appInstance.fps.value,lvl:NF.appInstance.gfx.level,note:NF.appInstance.gfx.note}))}
  return out});
 // 8 settings persistence
 await T('8_persist',async()=>{await p.evaluate(()=>{NF.appInstance.ui.openMenu('settings');document.getElementById('tMotion').click();document.querySelector('#segGfx button[data-v=balanced]').click()});await p.waitForTimeout(400);
  const s=await p.evaluate(()=>{try{return {ls:Object.keys(localStorage).map(k=>k+'='+localStorage[k])}}catch(e){return 'ls err '+e.message}});
  await p.reload();await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T,null,{timeout:30000});await p.waitForTimeout(500);
  const a=await p.evaluate(()=>({reduce:NF.settings.reduceMotion,gfx:NF.settings.graphics,body:document.body.classList.contains('reduce-motion'),loading:getComputedStyle(document.getElementById('loading')).display}));return {s,a}});
 log('console_main',[...new Set(p.msgs)]);log('blocked_main',[...new Set(p.blocked)]);
 await p.context().close();
 // reduced motion
 p=await mk({reducedMotion:'reduce'});await p.goto(url);
 await T('8_rm',async()=>{await p.waitForFunction(()=>window.NF&&NF.appInstance&&NF.appInstance.T,null,{timeout:30000});await p.waitForTimeout(300);
  const l=await p.evaluate(()=>{const l=document.getElementById('loading');return {disp:getComputedStyle(l).display,op:getComputedStyle(l).opacity,rm:NF.settings.reduceMotion}});
  await p.evaluate(()=>{NF.appInstance.enterStage(3,{jump:true,fromAfar:true,instant:true});NF.appInstance.fastForward(4);NF.appInstance.ui.openMenu('help')});
  // measure instant: open then read opacity after 50ms
  await p.waitForTimeout(60);const m=await p.evaluate(()=>{const h=document.getElementById('help');return {op:getComputedStyle(h).opacity,disp:getComputedStyle(h).display}});
  await p.evaluate(()=>{NF.appInstance.ui.closeMenus()});await p.waitForTimeout(60);const mc=await p.evaluate(()=>getComputedStyle(document.getElementById('help')).display);
  await p.evaluate(()=>{NF.appInstance.ui.toggleMath(true)});await p.waitForTimeout(60);
  const tr=await p.evaluate(()=>{for(let k=0;k<120;k++)NF.trace.sample(1/60,true);NF.trace.drawNow();const c=document.querySelector('#math canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nz=0;for(let i=3;i<d.length;i+=4)if(d[i])nz++;return {nz,running:NF.trace.running}});
  await shot(p,'reducemotion_trace');
  await p.evaluate(()=>{NF.appInstance.ui.toggleMath(false);NF.appInstance.ui.showRecap()});await p.waitForTimeout(60);
  const rc=await p.evaluate(()=>({op:getComputedStyle(document.getElementById('recap')).opacity,disp:getComputedStyle(document.getElementById('recap')).display}));await shot(p,'reducemotion_recap');
  return {l,helpOpen50ms:m,helpClosed50ms:mc,tr,recap50ms:rc}});
 log('console_rm',[...new Set(p.msgs)]);
 await browser.close();
 fs.writeFileSync(OUT+name+'_results.json',JSON.stringify(R,null,1));
})().catch(e=>{console.log('FATAL',e);process.exit(1)});
