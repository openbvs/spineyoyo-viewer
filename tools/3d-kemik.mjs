// 3D: kemik (CT-Bone) ön ayarı + MIP (slab) denemesi
import {baslat,ciftTikla} from './ac.mjs';
const {browser,page}=await baslat(); await ciftTikla(page,'BT sentetik - ilk');
await page.getByText('No, do not ask again').click().catch(()=>{});
await page.locator('[data-cy="Layout"]').first().click(); await page.waitForTimeout(400);
await page.getByText(/^(3D only|Yalnızca 3B)$/).first().click(); await page.waitForTimeout(12000);
const b=await page.locator('[data-cy="viewport-pane"]').first().boundingBox(); await page.mouse.move(b.x+b.width/2,b.y+b.height/2); await page.waitForTimeout(600);
await page.locator('[data-cy="windowLevelMenu-btn"]').first().click(); await page.waitForTimeout(700);
const t=await page.$$eval('div,span,button',e=>[...new Set(e.map(x=>(x.innerText||'').trim()).filter(s=>s&&s.length<30))]); console.log('MENU',t.slice(-40).join(' | '));
await page.screenshot({path:'../ekran/12c-3d-menu.png'});
const r=page.getByText(/Rendering|Presets|Ön ayar/i).first(); if(await r.count()){ await r.click(); await page.waitForTimeout(800);
  console.log('ALT',(await page.$$eval('div,span,button',e=>[...new Set(e.map(x=>(x.innerText||'').trim()).filter(s=>s&&s.length<30))])).slice(-60).join(' | '));
  await page.screenshot({path:'../ekran/12d-3d-presetler.png'}); }
await browser.close();
