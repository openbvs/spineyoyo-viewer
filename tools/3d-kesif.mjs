import {baslat,ciftTikla} from './ac.mjs';
const {browser,page}=await baslat(); await ciftTikla(page,'BT sentetik - ilk');
await page.getByText('No, do not ask again').click().catch(()=>{});
await page.locator('[data-cy="Layout"]').first().click(); await page.waitForTimeout(400);
await page.getByText(/^(3D only|Yalnızca 3B)$/).first().click(); await page.waitForTimeout(12000);
const b=await page.locator('[data-cy="viewport-pane"]').first().boundingBox(); await page.mouse.move(b.x+b.width/2,b.y+b.height/2); await page.waitForTimeout(800);
console.log(await page.$$eval('[data-cy]',e=>[...new Set(e.map(x=>x.getAttribute('data-cy')))].join(',')));
console.log(await page.$$eval('[aria-label],[title]',e=>[...new Set(e.map(x=>x.getAttribute('aria-label')||x.getAttribute('title')))].join(' | ')));
await page.screenshot({path:'../ekran/12b-3d-hover.png'}); await browser.close();
