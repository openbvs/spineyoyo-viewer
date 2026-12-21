import {baslat,ciftTikla} from './ac.mjs'; import {aracSec,cizgi,tikla,vp,kaydir} from './yardim.mjs';
const {browser,page}=await baslat(); await ciftTikla(page,'BT sentetik - ilk');
let b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2;
await kaydir(page,cx,cy,-40); await page.waitForTimeout(800);  // ortadaki kesit (vertebra gövdesi)
await page.screenshot({path:'../ekran/07-bt-kesit.png'});
// uzunluk: vertebra gövdesinin enine genişliği (~ 40 px*1.2mm)
await aracSec(page,'Length'); await cizgi(page,[[cx-70,cy+140],[cx+70,cy+140]]);
await aracSec(page,'EllipticalROI'); await cizgi(page,[[cx-40,cy+110],[cx+40,cy+170]]);
await aracSec(page,'Probe'); await tikla(page,[[cx-300,cy+30]]);
await page.mouse.move(cx+400,cy-300); await page.waitForTimeout(500);
await page.screenshot({path:'../ekran/08-bt-olcum.png'}); await browser.close();
