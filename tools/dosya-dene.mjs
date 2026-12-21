// Dosya katmanı denemesi (sentetik): __syvDosya.dosyaAc → yukle (açılış ekranından ve görüntüleyiciden), liste/oku, kaydet.
import {ac} from './ortak.mjs'; import {ciftTikla} from './ac.mjs'; import fs from 'node:fs'; import path from 'node:path';
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.dcm')?[path.join(d,e.name)]:[])}
const {browser,page,log}=await ac();
await page.goto('http://127.0.0.1:3109/local',{waitUntil:'networkidle'});
console.log('ortam',await page.evaluate(()=>window.__syvDosya.ortam),'| kanca',await page.evaluate(()=>typeof window.__syvOhifYukle));
async function acVeYukle(klasor){
  const [fc]=await Promise.all([page.waitForEvent('filechooser'), page.evaluate(()=>{ window.__secim=window.__syvDosya.dosyaAc(); })]);
  await fc.setFiles(walk(path.resolve(klasor)));
  return page.evaluate(async()=>{ const f=await window.__secim; return window.__syvDosya.yukle(f); });
}
const pane=async(tetkik)=>{ await page.waitForTimeout(4000); await ciftTikla(page,tetkik); await page.locator('[data-cy="viewport-pane"] canvas').first().waitFor({timeout:30000}); await page.waitForTimeout(4000);
  for (const s of ['Tümünü atla','Skip all']) await page.getByText(s).first().click({timeout:1000}).catch(()=>{});
  return page.evaluate(()=>{const v=window.cornerstone.getRenderingEngines()[0].getViewports()[0]; return {url:location.pathname, kesit:v.getImageIds().length};}); };
console.log('1 · açılış ekranından BT:',await acVeYukle('../demo-veri/BT/20240110'),'dosya →',JSON.stringify(await pane('BT sentetik - ilk')));
await page.screenshot({path:'../ekran/disa/d-dosya-katmani-bt.png'});
const l=await page.evaluate(async()=>{const ids=window.__syvDosya.liste(); const b=await window.__syvDosya.oku(ids[0]); return {sayi:ids.length,ilkBayt:b.byteLength,dicm:new TextDecoder().decode(new Uint8Array(b,128,4))};});
console.log('liste/oku',JSON.stringify(l));
const [d]=await Promise.all([page.waitForEvent('download'), page.evaluate(()=>window.__syvDosya.kaydet(new Blob(['deneme']),'katman-deneme.txt'))]);
console.log('kaydet →',d.suggestedFilename());
console.log('2 · görüntüleyiciden MR:',await acVeYukle('../demo-veri/MR'),'dosya →',JSON.stringify(await pane('MR sentetik')));
console.log('hata',JSON.stringify(log.fail.slice(0,3)),'konsol',JSON.stringify(log.console.filter(x=>x.startsWith('error')).slice(0,3)),'dış',log.req.filter(r=>!/^(http:\/\/127\.0\.0\.1|blob:|data:)/.test(r.u)).length);
await browser.close();
