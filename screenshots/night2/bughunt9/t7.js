const {launch}=require('./h.js');
(async()=>{
 const {browser,page}=await launch();
 await page.evaluate(()=>{NF.settings.predict=true;});
 const d=()=>page.evaluate(()=>{const e=document.activeElement;const cs=getComputedStyle(e);return e.tagName+'#'+e.id+'.'+(e.className+'').slice(0,20)+' "'+(e.textContent||'').trim().slice(0,14)+'" fv='+e.matches(':focus-visible')+' ol='+cs.outlineStyle+' menus='+['settings','explore','help','myths','recap','predict'].filter(m=>{const x=document.getElementById(m);return x&&!x.hidden&&(x.classList.contains('open')||m==='predict')}).join(',')});
 const k=async(key,tag)=>{await page.keyboard.press(key);await page.waitForTimeout(350);console.log(tag||key,'->',await d());};
 // menus via keyboard: focus top buttons, Enter, Tab inside, Esc
 for(const id of ['btnExplore','btnSettings','btnHelp']){
  await page.focus('#'+id);console.log('focus',id,await d());
  await k('Enter','Enter');await k('Tab');await k('Tab');await k('Shift+Tab');await k('Escape','Esc');
 }
 // myths from help
 await page.focus('#btnHelp');await k('Enter','help');
 const mb=await page.$('#help button:not(.close), #help .btn');console.log('help first btn',mb?await mb.textContent():null);
 for(let n=0;n<14;n++)await page.keyboard.press('Tab');console.log('after 14 tabs in help',await d());
 await k('Escape','Esc');
 // glossary with keyboard
 await page.evaluate(()=>NF.appInstance.ui.closeMenus());
 await page.focus('.gl');await k('Enter','gl Enter');console.log('card', await page.evaluate(()=>{const g=document.getElementById('glCard');return g&&!g.hidden&&g.className}));
 await k('Tab','gl Tab');await k('Escape','gl Esc');
 console.log('glcard after esc',await page.evaluate(()=>{const g=document.getElementById('glCard');return g&&(g.hidden||!g.classList.contains('show'))}));
 // prediction by keyboard
 await page.evaluate(()=>{const a=NF.appInstance;a.enterStage(1,{jump:true,fromAfar:true});a.fastForward(3)});
 await page.focus('#cNext');await k('Enter','Next Enter');
 await k('Tab','card Tab');await k('Tab','card Tab');await k('Tab','card Tab');await k('Tab','card Tab');await k('Tab','card Tab');
 await k('Shift+Tab','card ShiftTab');
 await k('Enter','card Enter(pick)');await page.waitForTimeout(3000);console.log('after',await d());
 // Space on narration collapse toggle & collapsed focus
 await page.focus('#narrCollapse');await k('Enter','collapse');await k('Tab','collapsedTab');await k('Tab');await k('Tab');
 await k('Escape','Esc collapsed');
 await browser.close();
})();
