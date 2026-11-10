const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.focus('#narrCollapse');await page.keyboard.press('Enter');await page.waitForTimeout(800);
 console.log(await page.evaluate(()=>{const n=document.getElementById('narr');const cs=getComputedStyle(n);const g=document.querySelector('#narr .gl');const gr=g.getBoundingClientRect();return{cls:n.className,body:document.body.className,op:cs.opacity,vis:cs.visibility,pe:cs.pointerEvents,grect:[gr.left,gr.top,gr.width,gr.height].map(Math.round),inert:n.inert,ariah:n.getAttribute('aria-hidden'),ngb:getComputedStyle(document.getElementById('narrBody')||n).visibility}}));
 await page.screenshot({path:'collapsed.png'});
 for(let n=0;n<5;n++){await page.keyboard.press('Tab');console.log(await page.evaluate(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();return e.tagName+' "'+e.textContent.trim().slice(0,15)+'" rect='+[r.left,r.top,r.width,r.height].map(Math.round)+' op='+getComputedStyle(e.closest('#narr')||e).opacity+' vis='+getComputedStyle(e).visibility}));}
 await page.screenshot({path:'collapsed_focus.png'});
 await browser.close();
})();
