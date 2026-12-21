// Kayan anlatım (CD-318/007-008): 5 kart, görseller yükleniyor, ok/liste/kaydırma çalışıyor, taşma yok
import {ac} from './ortak.mjs';
const K=process.env.SYV_URL||'http://127.0.0.1:3109'; const dil=process.env.DIL==='en'?'?lng=en':'';
for (const [w,h,tel] of [[1440,900,0],[1024,768,0],[390,844,1]]) {
  const {browser,page}=await ac({viewport:{width:w,height:h},hasTouch:!!tel,isMobile:!!tel}); const hata=[]; page.on('pageerror',e=>hata.push(e.message));
  await page.goto(K+'/'+dil,{waitUntil:'networkidle'}); await page.waitForSelector('.syv-anl'); await page.locator('.syv-anl').scrollIntoViewIfNeeded(); await page.waitForTimeout(1500);
  const r=await page.evaluate(()=>{ const s=document.querySelector('.syv-anl-serit'); const imgs=[...s.querySelectorAll('img')]; return {kart:imgs.length, cizilen:imgs.filter(i=>i.complete&&i.naturalWidth).length, tasma:document.querySelector('#syv-giris').scrollWidth>innerWidth, aktif:window.__syvAnlatim.aktif()}; });
  if (!tel) { await page.locator('.syv-anl-oklar [data-yon="1"]').click(); await page.waitForTimeout(900); r.okSonra=await page.evaluate(()=>[window.__syvAnlatim.aktif(), Math.round(document.querySelector('.syv-anl-serit').scrollLeft/document.querySelector('.syv-anl-serit').clientWidth)]);
    if (w>1000) { await page.locator('.syv-anl-liste button[data-i="3"]').click(); await page.waitForTimeout(900); r.listeSonra=await page.evaluate(()=>window.__syvAnlatim.aktif()); } }
  else { const s=await page.locator('.syv-anl-serit').boundingBox(); await page.evaluate(()=>{const s=document.querySelector('.syv-anl-serit'); s.scrollTo({left:s.clientWidth*2});}); await page.waitForTimeout(900); r.kaydirSonra=await page.evaluate(()=>[window.__syvAnlatim.aktif(), document.querySelector('.syv-anl-nokta .on')?.dataset.i]); }
  await page.screenshot({path:`/private/tmp/claude-501/s/608798049327/scratchpad/anl-${w}.png`}); r.hata=hata; console.log(w, JSON.stringify(r)); await browser.close(); }
