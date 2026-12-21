// Dokunmatik parmak ve kalem ile uzunluk ölçümü; fareyle aynı uzunlukta çizgiyle karşılaştırır (sentetik BT).
import {ac} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import {ciftTikla} from './ac.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs'; import path from 'node:path';
const {browser,ctx,page,log}=await ac({dokunmatik:true});
await yukle(page,path.resolve('../demo-veri')); await ciftTikla(page,'BT sentetik - ilk');
const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2; const L=200;
const cdp=await ctx.newCDPSession(page);
const olc=()=>page.evaluate(()=>window.cornerstoneTools.annotation.state.getAllAnnotations().map(a=>{const s=Object.values(a.data.cachedStats||{})[0]||{}; return {arac:a.metadata.toolName,y:Math.round(a.data.handles.points[0][1]),mm:+(+s.length).toFixed(2)};}));
await aracSec(page,'Length');
// 1 · fare
await cizgi(page,[[cx-L/2,cy-150],[cx+L/2,cy-150]]); await page.waitForTimeout(400);
// 2 · kalem (pointerType pen)
const kalem=async(tip,x,y,btn='left')=>cdp.send('Input.dispatchMouseEvent',{type:tip,x,y,button:btn,buttons:tip==='mouseReleased'?0:1,clickCount:1,pointerType:'pen',force:0.6});
await kalem('mouseMoved',cx-L/2,cy+30,'none'); await kalem('mousePressed',cx-L/2,cy+30);
for(let i=1;i<=12;i++){ await kalem('mouseMoved',cx-L/2+L*i/12,cy+30); await page.waitForTimeout(16);} await kalem('mouseReleased',cx+L/2,cy+30); await page.waitForTimeout(500);
await page.waitForTimeout(1500);
// 3 · parmak (dokunmatik olay)
const dokun=async(tip,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:tip,touchPoints:tip==='touchEnd'?[]:[{x,y,radiusX:4,radiusY:4,force:1,id:1}]});
await dokun('touchStart',cx-L/2,cy-60); for(let i=1;i<=12;i++){ await dokun('touchMove',cx-L/2+L*i/12,cy-60); await page.waitForTimeout(16);} await dokun('touchEnd',0,0); await page.waitForTimeout(500);
await page.mouse.move(cx+500,cy-300); await page.waitForTimeout(400);
const v=await olc(); console.log(JSON.stringify(v));
await page.screenshot({path:'../ekran/pwa/c-dokunmatik-kalem.png'});
// iki parmakla yakınlaştırma (pinch) çalışıyor mu: kamera ölçeği değişmeli
const once=await page.evaluate(()=>window.cornerstone.getRenderingEngines()[0].getViewports()[0].getCamera().parallelScale);
await page.locator('[data-cy="Zoom-btn"],[data-cy="Zoom"]').first().click().catch(()=>{});
const iki=async(tip,d)=>cdp.send('Input.dispatchTouchEvent',{type:tip,touchPoints:tip==='touchEnd'?[]:[{x:cx-d,y:cy,id:1},{x:cx+d,y:cy,id:2}]});
await iki('touchStart',40); for(let d=40;d<=160;d+=10){ await iki('touchMove',d); await page.waitForTimeout(16);} await iki('touchEnd',0); await page.waitForTimeout(500);
const sonra=await page.evaluate(()=>window.cornerstone.getRenderingEngines()[0].getViewports()[0].getCamera().parallelScale);
console.log('iki parmak yakınlaştırma: ölçek',once.toFixed(1),'→',sonra.toFixed(1));
console.log('hata',log.fail.slice(0,3)); await browser.close();
