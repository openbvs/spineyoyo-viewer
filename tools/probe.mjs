import {ac} from './ortak.mjs';
const {browser,page,log}=await ac();
await page.goto('http://127.0.0.1:3109/local',{waitUntil:'networkidle',timeout:60000});
await page.waitForTimeout(2000);
await page.screenshot({path:'../ekran/00-probe.png'});
console.log('title',await page.title()); console.log('inputs',await page.$$eval('input[type=file]',e=>e.map(x=>({webkitdirectory:x.webkitdirectory,multiple:x.multiple}))));
console.log('text',(await page.innerText('body')).slice(0,400)); console.log(log.console.slice(0,8), log.fail);
console.log('dış istek:',log.req.filter(r=>!r.u.startsWith('http://127.0.0.1')).map(r=>r.u));
await browser.close();
