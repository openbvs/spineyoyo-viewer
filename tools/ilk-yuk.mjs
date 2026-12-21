// İlk açılış ölçümü: service worker kapalı, boş önbellek. /local açılışı ve BT açılışı ayrı ayrı indirilen bayt.
import {chromium} from 'playwright-core'; import {chromePath} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import {ciftTikla} from './ac.mjs'; import path from 'node:path';
const browser=await chromium.launch({executablePath:chromePath(),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl']});
const ctx=await browser.newContext({viewport:{width:1600,height:950},serviceWorkers:'block'}); const page=await ctx.newPage();
const cdp=await ctx.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
const say={}; let toplam=0, n=0, url={}, ort=0, mik=0;
cdp.on('Network.responseReceived',e=>{url[e.requestId]=e.response.url;});
cdp.on('Network.loadingFinished',e=>{toplam+=e.encodedDataLength; n++; const u=url[e.requestId]||''; if(/\/ort\//.test(u)) ort+=e.encodedDataLength; if(/microscopy/.test(u)) mik+=e.encodedDataLength;});
const anlik=()=>({MB:+(toplam/1048576).toFixed(2),istek:n,ortMB:+(ort/1048576).toFixed(2),mikroskopMB:+(mik/1048576).toFixed(2)});
const t0=Date.now(); await page.goto((process.env.SYV_URL||'http://127.0.0.1:3109')+'/local',{waitUntil:'networkidle'}); console.log('açılış',JSON.stringify(anlik()),((Date.now()-t0)/1000).toFixed(1)+' sn');
const a=toplam; await yukle(page,path.resolve('../demo-veri')); await ciftTikla(page,'BT sentetik - ilk'); await page.waitForTimeout(2000);
console.log('BT açıldıktan sonra',JSON.stringify(anlik()),'(sentetik DICOM dosyaları ağdan gelmez)');
await browser.close();
