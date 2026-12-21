import {chromium} from 'playwright-core'; import {chromePath} from './ortak.mjs';
const browser=await chromium.launch({executablePath:chromePath(),headless:true});
const ctx=await browser.newContext({viewport:{width:375,height:812},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block'}); const page=await ctx.newPage();
await page.goto('http://127.0.0.1:3109/local',{waitUntil:'networkidle'}); await page.waitForTimeout(800);
await page.screenshot({path:'../ekran/serit/telefon-acilis.png'});
await page.locator('#syv-disa-dugme').click(); await page.waitForTimeout(300); await page.screenshot({path:'../ekran/serit/telefon-menu.png'});
await browser.close();
