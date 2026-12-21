// Kayan anlatım için gerçek viewer ekranları (sentetik demo-veri): 1 dosya seç · 2 seçtim (liste) · 3 açıldı · 4 ölçtüm · 5 sildim
import {ac} from './ortak.mjs'; import {ciftTikla} from './ac.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs'; import path from 'node:path'; import fs from 'node:fs';
const K=process.env.SYV_URL||'http://127.0.0.1:3100'; const OUT=path.resolve(process.argv[2]); fs.mkdirSync(OUT,{recursive:true});
const dil=process.env.DIL||'tr';
const {browser,page}=await ac({viewport:{width:1280,height:800}});
await page.goto(K+'/',{waitUntil:'networkidle'}); if(dil==='en'){ await page.evaluate(()=>localStorage.setItem('syv-dil','en')); await page.reload({waitUntil:'networkidle'}); }
await page.waitForSelector('#syv-giris:not([hidden])'); await page.evaluate(()=>document.querySelectorAll('video').forEach(v=>{v.pause(); v.currentTime=0;}));
await page.screenshot({path:`${OUT}/1-${dil}.png`});
const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.locator('.syv-kare[data-is=klasor]').click()]); await fc.setFiles(path.resolve('../demo-veri'));
await page.getByText('Rontgen sentetik',{exact:true}).waitFor(); await page.getByText('Rontgen sentetik',{exact:true}).click(); await page.waitForTimeout(800);
await page.screenshot({path:`${OUT}/2-${dil}.png`});
await page.getByText(/^(Basic Viewer|Temel görüntüleyici)$/).first().click(); await page.waitForTimeout(6000); await page.getByText(/No, do not ask again|Hayır, bir daha sorma/).first().click().catch(()=>{}); await page.waitForTimeout(800);
await page.mouse.move(5,400); await page.screenshot({path:`${OUT}/3-${dil}.png`});
const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2; await aracSec(page,'Length'); await cizgi(page,[[cx-70,cy-120],[cx+60,cy+150]]); await page.waitForTimeout(800);
await page.mouse.move(5,400); await page.screenshot({path:`${OUT}/4-${dil}.png`});
await page.locator('#syv-olcum-sil').click(); await page.waitForTimeout(800); await page.screenshot({path:`${OUT}/5-${dil}.png`});
await browser.close(); console.log('ok',dil);
