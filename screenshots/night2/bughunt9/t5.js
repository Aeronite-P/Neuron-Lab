const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.evaluate(()=>{NF.settings.predict=true;});
 const chk=async(tag)=>{await page.waitForTimeout(600);const r=await page.evaluate(()=>{const a=NF.appInstance;const vw=innerWidth,vh=innerHeight;const off=[];for(const id of ['topbar','narr','controls','math','recap','predict','pStrip','pTitle']){const e=document.getElementById(id);if(!e||e.hidden)continue;const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>vw+1||r.bottom>vh+1||r.left<-1||r.top<-1)off.push(id+':'+[r.left,r.top,r.right,r.bottom].map(Math.round));}
   const cv=document.querySelector('canvas');return{vw,vh,cw:cv.width,ch:cv.height,i:a.T.i,off,sx:document.documentElement.scrollWidth>vw,sy:document.documentElement.scrollHeight>vh,nan:isNaN(a.MS.V),rcap:a.ui.isRecap(),pend:NF.predict.pending,pe:document.getElementById('predict').hidden,scrim:document.getElementById('predictScrim').className}});console.log(tag,JSON.stringify(r));};
 const storm=async()=>{const sizes=[[700,500],[1920,1080],[1024,768],[900,600],[1440,900],[1280,800]];for(let n=0;n<30;n++){const s=sizes[(n*7)%sizes.length];await page.setViewportSize({width:s[0],height:s[1]});await page.waitForTimeout(100);}};
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(8,{jump:true,fromAfar:true});a.fastForward(5)});
 await storm();await page.setViewportSize({width:1440,height:900});await chk('stage9');
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(9,{jump:true,fromAfar:true});a.T.visited=new Set([0,1,2,3,4,5,6,7,8,9]);a.fastForward(40);});
 await page.waitForTimeout(500);console.log('recap?',await page.evaluate(()=>NF.appInstance.ui.isRecap()));
 if(!await page.evaluate(()=>NF.appInstance.ui.isRecap()))await page.evaluate(()=>NF.appInstance.ui.showRecap());
 await storm();await page.setViewportSize({width:1440,height:900});await chk('recap');
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(1,{jump:true,fromAfar:true});a.fastForward(3)});await page.keyboard.press('ArrowRight');await page.waitForTimeout(400);
 console.log('card',await page.evaluate(()=>NF.predict.pending));
 await storm();await page.setViewportSize({width:1440,height:900});await chk('card');
 // card positions at small sizes
 for(const s of [[700,500],[1024,768],[1920,1080]]){await page.setViewportSize({width:s[0],height:s[1]});await chk('card@'+s);}
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 // tablet sheet across 900 breakpoint with math
 let errs=0;
 for(let n=0;n<10;n++){
  await page.setViewportSize({width:1000,height:700});await page.waitForTimeout(150);
  await page.keyboard.press('m');await page.waitForTimeout(250);
  await page.setViewportSize({width:880,height:700});await page.waitForTimeout(250);
  const a=await page.evaluate(()=>{const m=document.getElementById('math').getBoundingClientRect();const c=document.getElementById('controls').getBoundingClientRect();return{open:document.body.classList.contains('math-open')||document.getElementById('math').classList.contains('open'),m:[m.left,m.top,m.right,m.bottom].map(Math.round),c:[c.top,c.bottom].map(Math.round),overlap:m.width>0&&m.bottom>c.top&&m.top<c.bottom&&m.right>0&&m.left<innerWidth}});
  if(n<2||a.overlap)console.log('sheet',n,JSON.stringify(a));
  await page.keyboard.press('m');await page.waitForTimeout(250);
 }
 await chk('end');
 await page.setViewportSize({width:1440,height:900});await chk('final');
 await browser.close();
})();
