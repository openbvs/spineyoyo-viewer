// Alt şerit taşma denemesi: farklı genişliklerde şerit tek satır mı, öğeler çakışıyor mu, metin ekran dışına çıkıyor mu.
import {chromium} from 'playwright-core'; import {chromePath} from './ortak.mjs';
const U=(process.env.SYV_URL||'http://127.0.0.1:3109')+'/local';
const browser=await chromium.launch({executablePath:chromePath(),headless:true});
for (const [ad,w,h,dokun] of [['telefon',375,812,true],['kucuk-telefon',320,640,true],['tablet',768,1024,true],['dizustu',1280,800,false],['masaustu',1600,950,false]]) {
  for (const dil of ['tr','en']) {
    const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:dokun,isMobile:dokun,serviceWorkers:'block'}); const page=await ctx.newPage();
    await page.addInitScript(d=>localStorage.setItem('syv-dil',d),dil); await page.goto(U,{waitUntil:'networkidle'}); await page.waitForTimeout(800);
    const r=await page.evaluate(()=>{ const q=s=>document.querySelector(s).getBoundingClientRect(); const e=q('#syv-etiket'),d=q('#syv-disa'),m=q('#syv-etiket-metin'),l=q('#syv-dil'); const met=document.getElementById('syv-etiket-metin');
      return {yukseklik:Math.round(e.height), cakisma:(d.right>m.left+1)||(m.right>l.left+1), tasma:Math.max(d.right,m.right,l.right)>innerWidth+0.5||document.documentElement.scrollWidth>innerWidth,
        kirpildi:met.scrollWidth>met.clientWidth, gorunen:met.innerText.trim()}; });
    console.log(ad.padEnd(14),dil,JSON.stringify(r));
    if (dil==='tr') await page.screenshot({path:`../ekran/serit/${ad}.png`,clip:{x:0,y:h-90,width:w,height:90}});
    await ctx.close();
  }
}
await browser.close();
