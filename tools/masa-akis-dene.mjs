// Aç → BT → ölç → CSV akışı (sentetik). Kullanım: SYV_URL=http://127.0.0.1:3100 node masa-akis-dene.mjs
import {ac} from './ortak.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs'; import fs from 'node:fs'; import path from 'node:path';
const URL=process.env.SYV_URL||'http://127.0.0.1:3100';
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.dcm')?[path.join(d,e.name)]:[])}
const {browser,page,log}=await ac();
await page.goto(URL+'/',{waitUntil:'networkidle'});
const [fc]=await Promise.all([page.waitForEvent('filechooser'), page.evaluate(()=>{ window.__secim=window.__syvDosya.dosyaAc(); })]);
await fc.setFiles(walk(path.resolve('../demo-veri/BT/20240110')));
await page.evaluate(async()=>window.__syvDosya.yukle(await window.__secim));
await page.locator('[data-cy="viewport-pane"] canvas').first().waitFor({timeout:60000}); await page.waitForTimeout(4000);
const kesit=await page.evaluate(()=>window.cornerstone.getRenderingEngines()[0].getViewports()[0].getImageIds().length);
const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2;
await aracSec(page,'Length'); await cizgi(page,[[cx-100,cy-100],[cx+100,cy-100]]); await page.waitForTimeout(600);
await page.locator('#syv-disa-dugme').click(); await page.waitForTimeout(300);
const [d]=await Promise.all([page.waitForEvent('download',{timeout:60000}), page.locator('#syv-disa-menu [data-is="csv"]').click()]);
const yol=path.join('/private/tmp/claude-501/s/608798049327/scratchpad', d.suggestedFilename()); await d.saveAs(yol);
const csv=fs.readFileSync(yol,'utf8');
console.log(JSON.stringify({adres:new globalThis.URL(page.url()).pathname,kesit,csvSatir:csv.trim().split('\n').length,csvIlk:csv.split('\n').slice(0,2).join(' | ').slice(0,200),shepherdDom:await page.locator('[class*="shepherd"]').count(),hata:log.fail.slice(0,3)}));
await browser.close();
