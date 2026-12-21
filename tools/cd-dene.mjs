// Radyoloji CD'si denemesi (sentetik CD): A) ayıklamasız (OHIF tek başına), B) Klasör seç, C) CD'den aç penceresi.
import {ac} from './ortak.mjs'; import {ciftTikla} from './ac.mjs'; import path from 'node:path';
const CD=path.resolve(process.argv[2]); const U=(process.env.SYV_URL||'http://127.0.0.1:3109')+'/local';
async function liste(page){ await page.getByText('BT sentetik - ilk').first().waitFor({timeout:240000}); await page.waitForTimeout(300); const t=await page.innerText('body'); return {tetkik:(t.match(/sentetik/g)||[]).length, satir:t.split('\n').filter(s=>/sentetik|CT|MR/.test(s)).slice(0,6).join(' | ')}; }
for (const durum of (process.argv[3]||'ABC').split('')) {
  const {browser,page,log}=await ac(); await page.goto(U,{waitUntil:'networkidle'});
  const t0=Date.now();
  if (durum==='A') { await page.evaluate(()=>{ window.__syvDicomAyikla=undefined; }); await page.locator('input[type=file]').nth(1).setInputFiles(CD); }
  if (durum==='B') { await page.locator('input[type=file]').nth(1).setInputFiles(CD); }
  if (durum==='C') {
    await page.evaluate(()=>{ delete window.showDirectoryPicker; }); // görünmez tarayıcıda yerel klasör seçici yok → klasör girişi yolu
    await page.locator(await page.locator('.syv-kare[data-is=cd]').isVisible() ? '.syv-kare[data-is=cd]' : '#syv-cd-dugme').click(); await page.waitForTimeout(400); await page.screenshot({path:'../ekran/disa/e-cd-pencere.png'});
    const [fc]=await Promise.all([page.waitForEvent('filechooser'), page.locator('#syv-cd-pencere .syv-cd-ana').click()]); await fc.setFiles(CD);
  }
  const l=await liste(page); const bellek=await page.evaluate(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null);
  console.log(durum, JSON.stringify({sn:((Date.now()-t0)/1000).toFixed(1), bellekMB:bellek, ayiklama:await page.evaluate(()=>window.__syvSonAyiklama||null), ...l, hata:log.fail.slice(0,2), konsolHata:log.console.filter(x=>x.startsWith('error')).length}));
  if (durum==='C') { await page.screenshot({path:'../ekran/disa/f-cd-liste.png'}); await ciftTikla(page,'BT sentetik - ilk'); await page.waitForTimeout(3000);
    console.log('  BT kesit', await page.evaluate(()=>window.cornerstone.getRenderingEngines()[0].getViewports()[0].getImageIds().length)); await page.screenshot({path:'../ekran/disa/g-cd-bt.png'}); }
  await browser.close();
}
