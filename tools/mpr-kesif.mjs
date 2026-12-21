import {baslat,ciftTikla} from './ac.mjs';
const {browser,page,log}=await baslat(); await ciftTikla(page,'BT sentetik - ilk');
await page.getByText('No, do not ask again').click().catch(()=>{});
const cys=await page.$$eval('[data-cy]',e=>[...new Set(e.map(x=>x.getAttribute('data-cy')))]); console.log(cys.join(','));
await page.locator('[data-cy="Layout"]').first().click().catch(e=>console.log('layout yok',e.message)); await page.waitForTimeout(600);
console.log('LAYOUT MENU:', (await page.$$eval('[data-cy],div,span',e=>[...new Set(e.map(x=>(x.innerText||'').trim()).filter(t=>t&&t.length<25))])).slice(0,120).join(' | '));
await page.screenshot({path:'../ekran/09-layout-menu.png'}); console.log(log.fail.slice(0,5)); await browser.close();
