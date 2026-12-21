import {baslat,ciftTikla} from './ac.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs';
const {browser,page}=await baslat(); await ciftTikla(page,'Rontgen sentetik'); await page.getByText('No, do not ask again').click().catch(()=>{});
const say=()=>page.evaluate(()=>({ann:window.cornerstoneTools.annotation.state.getAllAnnotations().map(a=>a.annotationUID.slice(0,6)),ms:window.__syvMS.getMeasurements().length}));
const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2; const r={};
await aracSec(page,'Length'); await cizgi(page,[[cx-80,cy],[cx+80,cy]]); await page.waitForTimeout(500); r.cizim=await say();
await page.keyboard.press('Backspace'); await page.waitForTimeout(500); r.silindi=await say();
await page.keyboard.press(process.env.TUS||'Meta+z'); await page.waitForTimeout(800); r.geri=await say();
await page.keyboard.press(process.env.TUS2||'Meta+Shift+z'); await page.waitForTimeout(800); r.ileri=await say();
console.log(JSON.stringify(r)); await browser.close();
