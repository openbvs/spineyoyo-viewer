// Zip denemesi: OsiriX/PACS indirmesi gibi zip'ler "Dosya seç" ile ve sürükle-bırak ile açılıyor mu.
// Kullanım: node tools/zip-dene.mjs <zip>... (SYV_URL ile canlı adres)
import {ac} from './ortak.mjs'; import {ciftTikla} from './ac.mjs'; import path from 'node:path'; import fs from 'node:fs';
const U=(process.env.SYV_URL||'http://127.0.0.1:3109')+'/local';
async function bekle(page){ await page.getByText('BT sentetik - ilk').first().waitFor({timeout:240000}); const t=await page.innerText('body'); return (t.match(/sentetik/g)||[]).length; }
for (const arg of process.argv.slice(2)) {
  const [yol,yolak]=arg.split('@'); const z=path.resolve(yol);
  const {browser,page,log}=await ac(); await page.goto(U,{waitUntil:'networkidle'}); const t0=Date.now();
  if (yolak==='birak') { // sürükle-bırak: açılış kutusuna gerçek bir drop olayı
    const b64=fs.readFileSync(z).toString('base64');
    const dt=await page.evaluateHandle(([b,ad])=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));const d=new DataTransfer();d.items.add(new File([u],ad,{type:'application/zip'}));return d;},[b64,path.basename(z)]);
    const hedef=page.locator('text=Dosya ya da klasörü buraya bırakın').first();
    for (const e of ['dragenter','dragover','drop']) await hedef.dispatchEvent(e,{dataTransfer:dt});
  } else await page.locator('input[type=file]').nth(0).setInputFiles(z);
  const tetkik=await bekle(page); const sn=((Date.now()-t0)/1000).toFixed(1);
  const bellek=await page.evaluate(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null);
  await ciftTikla(page,'BT sentetik - ilk'); await page.waitForTimeout(3000);
  const kesit=await page.evaluate(()=>window.cornerstone.getRenderingEngines()[0].getViewports()[0].getImageIds().length);
  console.log(path.basename(z).padEnd(22),(yolak||'sec').padEnd(6),JSON.stringify({MB:+(fs.statSync(z).size/1048576).toFixed(1),sn,bellekMB:bellek,tetkik,btKesit:kesit,ayiklama:await page.evaluate(()=>window.__syvSonAyiklama),hata:log.fail.slice(0,2),konsolHata:log.console.filter(x=>x.startsWith('error')).length}));
  if (yolak==='birak') await page.screenshot({path:'../ekran/disa/h-zip-bt.png'});
  await browser.close();
}
