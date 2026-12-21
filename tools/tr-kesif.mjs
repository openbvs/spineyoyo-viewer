// Türkçe arayüz + marka denetimi (yalnız sentetik demo-veri). Çıktı: ekran/tr/*.png
import {ac} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import path from 'node:path';
const {browser,page,log}=await ac();
await page.goto('http://127.0.0.1:3109/local',{waitUntil:'networkidle'}); await page.waitForTimeout(1500);
console.log('sekme:',await page.title(),'| lang:',await page.evaluate(()=>document.documentElement.lang));
await page.screenshot({path:'../ekran/tr/a-acilis.png'}); console.log('--AÇILIŞ--\n'+(await page.innerText('body')));
await yukle(page,path.resolve('../demo-veri')); await page.waitForTimeout(1500);
await page.screenshot({path:'../ekran/tr/b-liste.png'}); console.log('--LİSTE--\n'+(await page.innerText('body')).replace(/\s*\n\s*/g,' | ').slice(0,700));
await page.getByText('BT sentetik - ilk',{exact:true}).click(); await page.waitForTimeout(800);
await page.screenshot({path:'../ekran/tr/c-mod-sec.png'}); console.log('--MOD--\n'+(await page.innerText('body')).replace(/\s*\n\s*/g,' | ').slice(-500));
await page.getByText('Temel görüntüleyici',{exact:true}).first().click(); await page.waitForTimeout(7000);
for (const s of ['Skip all','Tümünü atla']) await page.getByText(s).first().click({timeout:1500}).catch(()=>{});
await page.waitForTimeout(800);
await page.screenshot({path:'../ekran/tr/d-bt.png'});
const ipuclari=await page.$$eval('[data-cy],[aria-label],[title]',e=>[...new Set(e.map(x=>x.getAttribute('aria-label')||x.getAttribute('title')||'').filter(Boolean))].join(' | '));
console.log('--BT metin--\n'+(await page.innerText('body')).replace(/\s*\n\s*/g,' | ').slice(0,900)); console.log('--BT etiketler--\n'+ipuclari.slice(0,1500));
// EN'e geç
await page.goto('http://127.0.0.1:3109/local',{waitUntil:'networkidle'}); await page.locator('#syv-dil button[data-dil="en"]').click(); await page.waitForTimeout(2500);
await page.screenshot({path:'../ekran/tr/e-acilis-en.png'}); console.log('--EN--\n'+(await page.innerText('body')).slice(0,300));
await page.locator('#syv-dil button[data-dil="tr"]').click(); await page.waitForTimeout(2000);
console.log('hata',log.fail,'konsol',log.console.filter(x=>x.startsWith('error')).slice(0,5));
console.log('dış istek',log.req.filter(r=>!r.u.startsWith('http://127.0.0.1')&&!r.u.startsWith('blob:')&&!r.u.startsWith('data:')).map(r=>r.u).slice(0,5));
await browser.close();
