// marka/simge.svg'den PWA PNG simgeleri üretir (başsız Chromium). Kullanım: cd tools && node simge-uret.mjs
import {ac} from './ortak.mjs'; import fs from 'node:fs';
const svg = fs.readFileSync('../marka/simge.svg','utf8');
const glif = svg.match(/<g[\s\S]*<\/g>/)[0];
// any: köşeleri yuvarlak tam simge · maskable: tam dolu zemin, glif güvenli alanda (%60)
const any = s => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1B6F66"/>${glif}</svg>`;
const mask = s => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 32 32"><rect width="32" height="32" fill="#1B6F66"/><g transform="translate(16 16) scale(0.72) translate(-16 -16)">${glif}</g></svg>`;
const apple = s => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 32 32"><rect width="32" height="32" fill="#1B6F66"/><g transform="translate(16 16) scale(0.85) translate(-16 -16)">${glif}</g></svg>`;
const isler = [['simge-192.png',any,192],['simge-512.png',any,512],['simge-maskable-512.png',mask,512],['apple-touch-180.png',apple,180],['favicon-32.png',any,32]];
const {browser,page}=await ac({viewport:{width:600,height:600}});
for (const [ad,f,s] of isler){ await page.setViewportSize({width:s,height:s}); await page.setContent(`<html><body style="margin:0;background:transparent">${f(s)}</body></html>`);
  await page.screenshot({path:`../marka/simgeler/${ad}`,omitBackground:true,clip:{x:0,y:0,width:s,height:s}}); console.log(ad,fs.statSync(`../marka/simgeler/${ad}`).size,'bayt'); }
await browser.close();
