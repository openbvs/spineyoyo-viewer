// Yeni giriş kareleri (giris.js) gerçekten açıyor mu: Dosya, Klasör, Zip, CD, sürükle-bırak. Kullanım: node giris-yukle-dene.mjs <BT klasörü> <zip> <CD klasörü>
import {ac} from './ortak.mjs'; import path from 'node:path'; import fs from 'node:fs';
const [BT,ZIP,CD]=process.argv.slice(2).map(x=>path.resolve(x)); const K=process.env.SYV_URL||'http://127.0.0.1:3109';
const dosyalar=d=>fs.readdirSync(d,{recursive:true}).map(f=>path.join(d,f)).filter(f=>fs.statSync(f).isFile());
for (const yol of (process.env.YOL||'dosya,klasor,zip,cd,birak').split(',')) {
  const {browser,page,log}=await ac({viewport:{width:1440,height:900}}); await page.goto(K+'/',{waitUntil:'networkidle'}); await page.waitForSelector('#syv-giris:not([hidden])'); const t0=Date.now();
  const kare=page.locator(`.syv-kare[data-is="${yol}"]`);
  if (yol==='dosya') { const [fc]=await Promise.all([page.waitForEvent('filechooser'),kare.click()]); await fc.setFiles(dosyalar(BT)); }
  if (yol==='klasor') { const [fc]=await Promise.all([page.waitForEvent('filechooser'),kare.click()]); await fc.setFiles(BT); }
  if (yol==='zip') { const [fc]=await Promise.all([page.waitForEvent('filechooser'),kare.click()]); await fc.setFiles(ZIP); }
  if (yol==='cd') { await page.evaluate(()=>{ delete window.showDirectoryPicker; }); await kare.click(); await page.waitForTimeout(300);
    const [fc]=await Promise.all([page.waitForEvent('filechooser'), page.locator('#syv-cd-pencere .syv-cd-ana').click()]); await fc.setFiles(CD); }
  if (yol==='birak') { const b64=fs.readFileSync(ZIP).toString('base64');
    const dt=await page.evaluateHandle(b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));const d=new DataTransfer();d.items.add(new File([u],'bt.zip',{type:'application/zip'}));return d;},b64);
    for (const e of ['dragenter','dragover','drop']) await page.locator('#syv-giris').dispatchEvent(e,{dataTransfer:dt}); }
  let ok=true; try { await page.getByText(/BT sentetik/).first().waitFor({timeout:120000}); } catch(e){ ok=false; }
  console.log(yol.padEnd(7), JSON.stringify({acildi:ok, sn:((Date.now()-t0)/1000).toFixed(1), adres:new URL(page.url()).pathname, giris:await page.locator('#syv-giris').isVisible(), hata:log.fail.slice(0,2), konsol:log.console.filter(x=>x.startsWith('error')).length}));
  await browser.close();
}
