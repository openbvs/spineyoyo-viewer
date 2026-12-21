// Dışa aktar denemesi (sentetik): CSV, kimliksizleştirme ZIP, video. Kullanım: node disa-dene.mjs <girdi klasörü> <çıktı klasörü>
import {ac} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import {ciftTikla} from './ac.mjs'; import {aracSec,cizgi,tikla,vp} from './yardim.mjs';
import path from 'node:path'; import fs from 'node:fs';
const [girdi,cikti]=[path.resolve(process.argv[2]),path.resolve(process.argv[3])]; fs.mkdirSync(cikti,{recursive:true});
const {browser,page,log}=await ac();
await yukle(page,girdi); await ciftTikla(page,'BT sentetik - ilk');
const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2;
await aracSec(page,'Length'); await cizgi(page,[[cx-100,cy-150],[cx+100,cy-150]]);
await aracSec(page,'EllipticalROI'); await cizgi(page,[[cx-40,cy+110],[cx+40,cy+170]]);
await aracSec(page,'Probe'); await tikla(page,[[cx-300,cy+30]]); await page.waitForTimeout(500);
async function sec(is){ await page.locator('#syv-disa-dugme').click(); await page.waitForTimeout(200);
  if(is==='csv') await page.screenshot({path:'../ekran/disa/a-menu.png'});
  const [d]=await Promise.all([page.waitForEvent('download',{timeout:240000}), page.locator(`#syv-disa-menu [data-is="${is}"]`).click()]);
  const yol=path.join(cikti,d.suggestedFilename()); await d.saveAs(yol); return yol; }
const csv=await sec('csv'); console.log('CSV',path.basename(csv)); console.log(fs.readFileSync(csv,'utf8'));
const t0=Date.now(); const z=await sec('anon'); console.log('ZIP',path.basename(z),fs.statSync(z).size,'bayt',((Date.now()-t0)/1000).toFixed(1),'sn');
const t1=Date.now(); const v=await sec('video'); console.log('VİDEO',path.basename(v),fs.statSync(v).size,'bayt',((Date.now()-t1)/1000).toFixed(1),'sn');
// video oynatılabiliyor mu
const vb=fs.readFileSync(v).toString('base64'); const tur=v.endsWith('.mp4')?'video/mp4':'video/webm';
console.log('video bilgisi',await page.evaluate(async([b64,t])=>{const bl=await (await fetch('data:'+t+';base64,'+b64)).blob(); const e=document.createElement('video'); e.muted=true; e.src=URL.createObjectURL(bl);
  await new Promise(r=>{e.onloadedmetadata=r; e.onerror=r;}); if(e.duration===Infinity){ e.currentTime=1e9; await new Promise(r=>{e.ontimeupdate=r;}); } return {sure:+e.duration.toFixed(2),en:e.videoWidth,boy:e.videoHeight};},[vb,tur]));
await page.screenshot({path:'../ekran/disa/b-sonrasi.png'});
console.log('hata',log.fail.slice(0,3),'konsol',log.console.filter(x=>x.startsWith('error')).slice(0,3));
console.log('dış istek',log.req.filter(r=>!/^(http:\/\/127\.0\.0\.1|blob:|data:)/.test(r.u)).length);
await browser.close();
