const h=require('./h.js');
(async()=>{
 const {browser,page}=await h.launch();
 const ev=(f,a)=>page.evaluate(f,a);
 await page.waitForTimeout(2000);
 await page.click('#btnSettings'); await page.click('#tAuto'); await page.waitForTimeout(100);
 console.log('after tAuto',await ev(()=>({ls:JSON.stringify(Object.assign({},localStorage)),ae:document.activeElement.id+'|'+document.activeElement.className})));
 await page.keyboard.press('Escape'); await page.waitForTimeout(400);
 console.log('after esc',await ev(()=>({ae:document.activeElement.id+'|'+document.activeElement.tagName,open:document.getElementById('settings').classList.contains('open'),disp:getComputedStyle(document.getElementById('settings')).display,vis:getComputedStyle(document.getElementById('settings')).visibility})));
 await browser.close();
})();
