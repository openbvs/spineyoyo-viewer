// Segmentasyon modu, yapay zekâ motoru (ort/) paketten çıkarıldıktan sonra açılıyor mu; hangi istekler 404 alıyor.
import {ac} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import path from 'node:path';
const {browser,page,log}=await ac(); const yok=[]; page.on('response',r=>{ if(r.status()===404) yok.push(r.url().replace('http://127.0.0.1:3109','')); });
await yukle(page,path.resolve('../demo-veri'));
await page.getByText('BT sentetik - ilk',{exact:true}).click(); await page.waitForTimeout(600);
await page.getByText('Segmentation',{exact:true}).first().click(); await page.waitForTimeout(12000);
for (const s of ['Tümünü atla','Skip all']) await page.getByText(s).first().click({timeout:1500}).catch(()=>{});
const araclar=await page.$$eval('[data-cy]',e=>[...new Set(e.map(x=>x.getAttribute('data-cy')))].filter(s=>/Marker|SegmentAny|AI|Brush|Label/i.test(s)));
console.log('segmentasyon araçları',JSON.stringify(araclar));
await page.locator('[data-cy="MarkerLabelmap-btn"]').first().click().catch(e=>console.log('tıklanamadı',e.message.slice(0,80)));
await page.waitForTimeout(8000);
const b=await page.locator('[data-cy="viewport-pane"]').first().boundingBox(); await page.mouse.click(b.x+b.width/2,b.y+b.height/2); await page.waitForTimeout(4000);
console.log('ekrandaki uyarı',JSON.stringify((await page.innerText('body')).split('\n').filter(s=>/hata|error|fail|model|yükle|load/i.test(s)).slice(0,5)));
await page.screenshot({path:'../ekran/pwa/d-segmentasyon.png'});
console.log('404',JSON.stringify(yok.slice(0,8)),'hata',JSON.stringify(log.fail.slice(0,3)),'konsol',JSON.stringify(log.console.filter(x=>x.startsWith('error')).slice(0,3)));
await browser.close();
