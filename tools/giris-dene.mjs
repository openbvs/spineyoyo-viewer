// Ana giriş (CD-318 A): genişliklerde taşma/çakışma, kare boyu, ekran görüntüsü
import {ac} from './ortak.mjs'; const K=process.env.SYV_URL||'http://127.0.0.1:3109';
const dil=process.env.DIL||'tr'; const {browser,page,log}=await ac({viewport:{width:1440,height:900}});
await page.goto(K+'/',{waitUntil:'networkidle'}); if(dil==='en'){ await page.evaluate(()=>localStorage.setItem('syv-dil','en')); await page.reload({waitUntil:'networkidle'}); }
await page.waitForSelector('#syv-giris:not([hidden])',{timeout:20000});
for (const [w,h] of [[1440,900],[1280,800],[1024,768],[768,1024],[390,844],[360,740]]) { await page.setViewportSize({width:w,height:h}); await page.waitForTimeout(500);
  const r=await page.evaluate(()=>{ const g=document.getElementById('syv-giris'); const k=[...g.querySelectorAll('.syv-kare')].map(e=>e.getBoundingClientRect());
    const disari=[...g.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect(); return q.width&&q.right>innerWidth+1&&!e.closest('.syv-anl-serit');}).map(e=>e.className||e.tagName).slice(0,4);
    const cak=[]; for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=k[i],b=k[j]; if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)cak.push(i+'-'+j);}
    const aile=document.getElementById('syv-aile'); const ab=aile&&aile.getBoundingClientRect(); const ust=document.elementFromPoint(innerWidth/2, ab?ab.top+ab.height/2:10);
    return {kare:k.map(q=>Math.round(q.width)+'×'+Math.round(q.height)).join(' '), disari, cak, aileUstte: !!(aile&&aile.contains(ust)), yazi:getComputedStyle(g.querySelector('.syv-kare b')).fontSize};});
  console.log(String(w).padEnd(5), JSON.stringify(r)); await page.screenshot({path:`../ekran/40-giris-${dil}-${w}.png`}); }
console.log('konsol', log.console.filter(x=>x.startsWith('error')).slice(0,3), 'hata', log.fail); await browser.close();
