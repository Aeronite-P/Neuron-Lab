const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.evaluate(()=>{NF.settings.predict=true;});
 const desc=()=>page.evaluate(()=>{const e=document.activeElement;if(!e)return'null';const cs=getComputedStyle(e);const r=e.getBoundingClientRect();return{t:e.tagName,id:e.id,c:(e.className+'').slice(0,30),txt:(e.textContent||'').trim().slice(0,20),fv:e.matches(':focus-visible'),ol:cs.outlineStyle+' '+cs.outlineWidth,bs:cs.boxShadow==='none'?'':'shadow',vis:r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight,hidden:!!e.closest('[hidden]')}});
 await page.mouse.click(5,5); // nothing
 await page.evaluate(()=>document.activeElement.blur());
 const seen=[];
 for(let n=0;n<60;n++){await page.keyboard.press('Tab');const d=await desc();seen.push(d);const flag=(d==='null'||d.t==='BODY'||!d.fv||(d.ol.startsWith('none')&&!d.bs)||!d.vis||d.hidden)?' <<<':'';console.log(n,JSON.stringify(d)+flag);}
 await browser.close();
})();
