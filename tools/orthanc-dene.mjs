// Orthanc modu uçtan uca: çalışma listesi → BT aç → MPR → röntgende Cobb (sahte Orthanc + sentetik veri)
import {ac} from './ortak.mjs'; import {aracSec,cizgi} from './yardim.mjs';
const PORT=process.env.PORT||3110; const {browser,page,log}=await ac();
await page.goto(`http://127.0.0.1:${PORT}/`,{waitUntil:'networkidle'}); await page.waitForTimeout(2500);
const liste=await page.innerText('body'); console.log('liste:',['BT sentetik - ilk','Rontgen sentetik','MR sentetik','US sentetik'].map(s=>s+(liste.includes(s)?' ✓':' ✗')).join(' · '));
await page.screenshot({path:'../ekran/20-orthanc-liste.png'}); await page.getByText('Confirm and hide').click().catch(()=>{});
await page.getByText('BT sentetik - ilk',{exact:true}).click(); await page.waitForTimeout(700);
await page.getByText('Basic Viewer',{exact:true}).first().click(); await page.waitForTimeout(9000);
await page.getByText('Confirm and hide').click().catch(()=>{}); await page.getByText('No, do not ask again').click().catch(()=>{});
await page.getByText('Skip all').click().catch(()=>{}); await page.waitForTimeout(500); await page.mouse.move(5,500); await page.screenshot({path:'../ekran/21a-orthanc-bt.png'}); console.log('url',page.url());
await page.locator('[data-cy="Layout"]').first().click(); await page.waitForTimeout(400); await page.getByText('MPR',{exact:true}).first().click(); await page.waitForTimeout(9000);
await page.mouse.move(5,500); await page.screenshot({path:'../ekran/21-orthanc-mpr.png'});
const dolu=await page.$$eval('[data-cy="viewport-pane"] canvas',cs=>cs.map(c=>{const t=document.createElement('canvas');t.width=64;t.height=64;const x=t.getContext('2d');x.drawImage(c,0,0,64,64);const d=x.getImageData(0,0,64,64).data;let k=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>30)k++;return +(k/4096).toFixed(2)}));
console.log('MPR dolu piksel:',JSON.stringify(dolu));
const istek=log.req.filter(r=>r.u.includes('/dicom-web/')); console.log('dicom-web istek:',istek.length,'· dış adres:',log.req.filter(r=>!r.u.startsWith(`http://127.0.0.1:${PORT}`)&&!r.u.startsWith('data:')&&!r.u.startsWith('blob:')).length);
console.log('hata:',log.fail.slice(0,3),'konsol:',log.console.filter(x=>x.startsWith('error')).slice(0,3));
await browser.close();
