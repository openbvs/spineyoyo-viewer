import {baslat,ciftTikla} from './ac.mjs';
const {browser,page}=await baslat(); await ciftTikla(page,'Rontgen sentetik');
await page.getByText('No, do not ask again').click().catch(()=>{});
console.log(await page.evaluate(()=>Object.keys(window).filter(k=>/^cornerstone|^services|^commandsManager|^ohif$/i.test(k)).join(',')));
const b=await page.locator('[data-cy="viewport-pane"]').first().boundingBox(); console.log(JSON.stringify(b));
const c=await page.$$eval('[data-cy="viewport-pane"] canvas',cs=>cs.map(c=>{const r=c.getBoundingClientRect();return [r.x,r.y,r.width,r.height,c.width,c.height]})); console.log(JSON.stringify(c));
await page.screenshot({path:'../ekran/16-dx.png'}); await browser.close();
