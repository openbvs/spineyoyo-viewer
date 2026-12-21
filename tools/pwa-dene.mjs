// PWA denetimi: manifest + kurulabilirlik + service worker önbelleği + İNTERNETSİZ açılış ve BT görüntüleme (sentetik).
import {ac} from './ortak.mjs'; import fs from 'node:fs'; import path from 'node:path';
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.dcm')?[path.join(d,e.name)]:[])}
const U=(process.env.SYV_URL||'http://127.0.0.1:3109')+'';
const {browser,ctx,page,log}=await ac();
await page.goto(U+'/local',{waitUntil:'networkidle'});
const sw=await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready; return r.active?.scriptURL;});
console.log('service worker:',sw);
// önbellek dolana kadar bekle
const t0=Date.now(); let say=0,hedef=0;
for(let i=0;i<120;i++){ [say,hedef]=await page.evaluate(async()=>{const k=(await caches.keys()).find(x=>x.startsWith('syv-uygulama-')); if(!k) return [0,1]; const n=(await (await caches.open(k)).keys()).length; const t=await (await fetch('/syv-sw.js')).text(); return [n, JSON.parse(t.match(/const LISTE = (\[.*\]);/)[1]).length];}); if(say>=hedef) break; await page.waitForTimeout(1000); }
console.log(`önbellek ${say}/${hedef} dosya · ${((Date.now()-t0)/1000).toFixed(1)} sn`);
const cdp=await ctx.newCDPSession(page);
const kur=await cdp.send('Page.getInstallabilityErrors'); console.log('kurulabilirlik hataları:',JSON.stringify(kur.installabilityErrors));
const man=await cdp.send('Page.getAppManifest'); console.log('manifest:',man.url,'hata',JSON.stringify(man.errors));
await page.reload({waitUntil:'networkidle'}); console.log('kontrol eden SW:',await page.evaluate(()=>!!navigator.serviceWorker.controller));
// İNTERNETSİZ
await ctx.setOffline(true);
const istekOnce=log.req.length;
await page.goto(U+'/local',{waitUntil:'load'}); await page.waitForTimeout(2500);
console.log('çevrimdışı sayfa:',(await page.innerText('body')).split('\n')[0],'| crossOriginIsolated',await page.evaluate(()=>crossOriginIsolated));
await page.screenshot({path:'../ekran/pwa/a-cevrimdisi-acilis.png'});
await page.locator('input[type=file]').first().setInputFiles(walk(path.resolve('../demo-veri'))); await page.waitForTimeout(4000);
await page.getByText('BT sentetik - ilk',{exact:true}).click(); await page.waitForTimeout(600);
await page.getByText('Temel görüntüleyici',{exact:true}).first().click(); await page.waitForTimeout(8000);
for (const s of ['Tümünü atla','Skip all']) await page.getByText(s).first().click({timeout:1500}).catch(()=>{});
await page.waitForTimeout(800);
const dolu=await page.evaluate(()=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0]; const g=document.createElement('canvas'); g.width=c.width; g.height=c.height; const x=g.getContext('2d'); x.drawImage(c,0,0); const d=x.getImageData(0,0,g.width,g.height).data; let n=0; for(let i=0;i<d.length;i+=16) if(d[i]>20) n++; return +(n/(d.length/16)).toFixed(3);});
console.log('çevrimdışı BT dolu piksel oranı:',dolu);
await page.screenshot({path:'../ekran/pwa/b-cevrimdisi-bt.png'});
const basarisiz=log.req.slice(istekOnce).length;
console.log('hata',log.fail.slice(0,3),'konsol hata',log.console.filter(x=>x.startsWith('error')).slice(0,4));
console.log('dış istek',log.req.filter(r=>!/^(http:\/\/127\.0\.0\.1|blob:|data:)/.test(r.u)).map(r=>r.u).slice(0,5));
await browser.close();
