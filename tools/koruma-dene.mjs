// Çalışma sayfası koruması (D12189): filmsiz girişte onay yok; film + ölçüm varken yenile/kapat → onay; Ana Sayfa yeni sekme; Yardım yeni sekme; ölçüm yerinde
import {ac} from './ortak.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs'; import path from 'node:path';
const K=process.env.SYV_URL||'http://127.0.0.1:3109'; const r={};
const {browser,ctx,page}=await ac({viewport:{width:1440,height:900}});
let onay=0; page.on('dialog',async d=>{ if(d.type()==='beforeunload'){ onay++; r.sonOnayCevap=r.reddet?'kal':'çık'; r.reddet?await d.dismiss():await d.accept(); } else await d.accept(); });
await page.goto(K+'/',{waitUntil:'networkidle'}); await page.waitForSelector('#syv-giris:not([hidden])'); await page.mouse.click(700,500);
await page.reload({waitUntil:'networkidle'}); r.girisOnay=onay;
const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.locator('.syv-kare[data-is=klasor]').click()]); await fc.setFiles(path.resolve('../demo-veri/Rontgen'));
await page.waitForURL(/viewer/); await page.waitForTimeout(5000); await page.getByText(/No, do not ask again|Hayır, bir daha sorma/).first().click().catch(()=>{});
const b=await vp(page); await aracSec(page,'Length'); await cizgi(page,[[b.x+b.width/2-60,b.y+b.height/2],[b.x+b.width/2+60,b.y+b.height/2]]); await page.waitForTimeout(600);
r.olcum=await page.evaluate(()=>window.__syvMS.getMeasurements().length);
const ev=page.locator('#syv-ev'); r.evGorunur=await ev.isVisible(); r.evHedef=await ev.getAttribute('target'); r.evAdres=await ev.getAttribute('href');
const [yeni]=await Promise.all([ctx.waitForEvent('page'),ev.click()]); r.evYeniSekme=!!yeni; await yeni.close();
r.olcumSonra=await page.evaluate(()=>window.__syvMS.getMeasurements().length); r.adres=new URL(page.url()).pathname;
// yenile → onay sorulmalı; "kal" deyince sayfa yerinde
r.reddet=true; const once=onay; await page.reload({timeout:5000}).catch(()=>{}); await page.waitForTimeout(800); r.yenileOnay=onay-once; r.kaldiktanSonraOlcum=await page.evaluate(()=>window.__syvMS.getMeasurements().length).catch(()=>'sayfa gitti');
// görüntüleyici → liste (uygulama içi) onay sormamalı
const o2=onay; await page.goBack().catch(()=>{}); await page.waitForTimeout(1500); r.icGecisOnay=onay-o2; r.icAdres=new URL(page.url()).pathname;
delete r.reddet; r.kapatOnay=await (async()=>{ const o3=onay; r.reddet=false; await page.close({runBeforeUnload:true}); await new Promise(x=>setTimeout(x,1500)); return onay-o3; })();
delete r.reddet; console.log(JSON.stringify(r)); await browser.close();
