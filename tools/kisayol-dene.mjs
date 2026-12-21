// P ve Shift (CD-318/009): BT serisinde P oynatır/durdurur (kesit ilerler), Shift basılı hasta kutusu, bırakınca gizli; tek görüntüde P uyarı
import {baslat,ciftTikla} from './ac.mjs';
const r={}; const {browser,page}=await baslat({viewport:{width:1440,height:900}}); const hata=[]; page.on('pageerror',e=>hata.push(e.message));
await page.waitForTimeout(1000); await ciftTikla(page,'BT sentetik - ilk'); await page.waitForTimeout(4000);
await page.mouse.click(900,450); const kesit=()=>page.evaluate(()=>{const C=window.__syvCine; const id=C.vg.getActiveViewportId(); return window.cornerstone.getRenderingEngines()[0].getViewport(id).getCurrentImageIdIndex();});
r.once=await kesit(); await page.keyboard.press('p'); await page.waitForTimeout(1500); r.oynarken=await kesit(); r.oynuyor=await page.evaluate(()=>{const C=window.__syvCine;return !!C.cs.getState().cines[C.vg.getActiveViewportId()]?.isPlaying;});
await page.keyboard.press('p'); await page.waitForTimeout(300); const d1=await kesit(); await page.waitForTimeout(800); r.durdu=d1===await kesit();
r.kutuOnce=await page.locator('#syv-hasta-kutu').isVisible(); await page.keyboard.down('Shift'); await page.waitForTimeout(200); r.kutuShift=await page.locator('#syv-hasta-kutu').isVisible(); r.kutuMetin=(await page.locator('#syv-hasta-kutu').innerText()).replace(/\n/g,' | ');
await page.screenshot({path:'/private/tmp/claude-501/s/608798049327/scratchpad/kisayol-shift.png'}); await page.keyboard.up('Shift'); await page.waitForTimeout(200); r.kutuSonra=await page.locator('#syv-hasta-kutu').isVisible();
r.cineTitle=await page.locator('[data-cy="Cine-btn"]').getAttribute('title').catch(()=>null); r.ipucu=await page.locator('#syv-kisayol').getAttribute('data-goster');
r.hata=hata; console.log(JSON.stringify(r)); await browser.close();
