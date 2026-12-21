// 3D: CT-Bone ve CT-MIP ön ayarları — ekran görüntüsü + döndürme
import {baslat,ciftTikla} from './ac.mjs';
const {browser,page}=await baslat(); await ciftTikla(page,'BT sentetik - ilk');
await page.getByText('No, do not ask again').click().catch(()=>{});
await page.locator('[data-cy="Layout"]').first().click(); await page.waitForTimeout(400);
await page.getByText(/^(3D only|Yalnızca 3B)$/).first().click(); await page.waitForTimeout(12000);
const b=await page.locator('[data-cy="viewport-pane"]').first().boundingBox(); const cx=b.x+b.width/2, cy=b.y+b.height/2;
async function preset(ad,dosya){ await page.mouse.move(cx,cy); await page.waitForTimeout(400);
  await page.locator('[data-cy="windowLevelMenu-btn"]').first().click(); await page.waitForTimeout(500);
  await page.getByText('Rendering Presets').first().click(); await page.waitForTimeout(700);
  await page.getByPlaceholder('Search all').fill(ad); await page.waitForTimeout(500);
  const lbl=page.getByText(ad,{exact:true}).last(); const bb=await lbl.boundingBox(); await page.mouse.click(bb.x+bb.width/2, bb.y-40); await page.waitForTimeout(700);
  await page.getByText('Cancel',{exact:true}).first().click().catch(()=>{}); await page.waitForTimeout(5000);
  await page.mouse.move(5,500); await page.screenshot({path:`../ekran/${dosya}.png`}); console.log('ok',ad); }
await preset('CT-Bones','13-3d-kemik');
// sola döndür (3D Rotate varsayılan sol tık)
try{ await page.mouse.move(cx,cy); await page.mouse.down(); await page.mouse.move(cx+120,cy,{steps:4}); await page.mouse.up(); await page.waitForTimeout(4000);
await page.mouse.move(5,500); await page.screenshot({path:'../ekran/14-3d-kemik-dondur.png'}); console.log('döndü'); }catch(e){ console.log('döndürme çöktü (yazılım GPU)',e.message.slice(0,80)); process.exit(0); }
await preset('CT-MIP','15-3d-mip');
await browser.close();
