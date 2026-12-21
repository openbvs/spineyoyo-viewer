// Telefon (390×844, dokunmatik): ölçüm çiz → Sil'e dokun; tekrar çiz ×2 → Tümünü sil'e dokun (onay) ; masaüstü ekran görüntüsü de
import {baslat,ciftTikla} from './ac.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs';
const tel=process.env.MASA?false:true;
const {browser,page,log}=await baslat({viewport:{width:1440,height:900},dokunmatik:tel}); await ciftTikla(page,'Rontgen sentetik');
if(tel){ await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(1500); await page.mouse.click(266,114); await page.waitForTimeout(500); await page.waitForTimeout(800); }
await page.getByText('No, do not ask again').click().catch(()=>{});
const say=()=>page.evaluate(()=>window.__syvMS.getMeasurements().length);
await page.screenshot({path:'../ekran/31-tel-panel.png'}); const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2; const r={};
const ciz=async dy=>{ await aracSec(page,'Length').catch(e=>r.arac=e.message); await cizgi(page,[[cx-60,cy+dy],[cx+60,cy+dy]]); await page.waitForTimeout(600); };
r.gorunur_bos=await page.locator('#syv-sil').isVisible();
await ciz(0); r.cizim=await say(); r.gorunur=await page.locator('#syv-sil').isVisible();
const bb=await page.locator('#syv-sil').boundingBox(); r.kutu=bb&&[Math.round(bb.x),Math.round(bb.y),Math.round(bb.width),Math.round(bb.height)];
await page.screenshot({path:`../ekran/31-olcum-sil-${tel?'telefon':'masa'}.png`});
if(tel) await page.locator('#syv-olcum-sil').tap(); else await page.locator('#syv-olcum-sil').click();
await page.waitForTimeout(500); r.sil_sonra=await say();
await ciz(-40); await ciz(40); r.iki=await say();
page.once('dialog',d=>{r.onay=d.message(); d.accept();});
if(tel) await page.locator('#syv-olcum-tumu').tap(); else await page.locator('#syv-olcum-tumu').click();
await page.waitForTimeout(600); r.tumu_sonra=await say(); r.gizlendi=!(await page.locator('#syv-sil').isVisible());
r.hata=log.fail.slice(0,2); console.log(JSON.stringify(r)); await browser.close();
