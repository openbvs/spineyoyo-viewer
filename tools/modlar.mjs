import {ac} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import path from 'node:path';
const {browser,page}=await ac(); await yukle(page,path.resolve('../demo-veri'));
await page.getByText('Confirm and hide').click().catch(()=>{});
await page.getByText('BT sentetik - ilk').click(); await page.waitForTimeout(800);
console.log(await page.$$eval('[data-cy], a, button',els=>els.map(e=>(e.innerText||'').trim()).filter(t=>t&&t.length<40)).then(a=>[...new Set(a)].join(' | ')));
await page.screenshot({path:'../ekran/02-modlar.png'}); console.log(await page.$$eval('a[href*="viewer"]',e=>e.map(x=>x.getAttribute('href'))));
await browser.close();
