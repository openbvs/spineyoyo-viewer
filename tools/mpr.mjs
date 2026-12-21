// MPR, 3D four up, 3D only + MIP (Slab) denemesi — her düzen için ekran görüntüsü ve viewport sayısı
import {baslat,ciftTikla} from './ac.mjs';
const {browser,page,log}=await baslat(); await ciftTikla(page,'BT sentetik - ilk');
await page.getByText('No, do not ask again').click().catch(()=>{});
async function duzen(ad,dosya,bekle=9000){
  await page.locator('[data-cy="Layout"]').first().click(); await page.waitForTimeout(500);
  await page.getByText(ad,typeof ad==='string'?{exact:true}:{}).first().click(); await page.waitForTimeout(bekle);
  await page.mouse.move(5,500);
  const n=await page.locator('[data-cy="viewport-pane"]').count();
  // her viewport'un canvas'ında boş olmayan piksel oranı
  const dolu=await page.$$eval('[data-cy="viewport-pane"] canvas',cs=>cs.map(c=>{try{const t=document.createElement('canvas');t.width=64;t.height=64;const x=t.getContext('2d');x.drawImage(c,0,0,64,64);const d=x.getImageData(0,0,64,64).data;let k=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>30)k++;return +(k/4096).toFixed(2)}catch(e){return 'x'}}));
  await page.screenshot({path:`../ekran/${dosya}.png`}); console.log(ad,'viewport',n,'dolu',JSON.stringify(dolu));
}
await duzen('MPR','10-mpr');
await duzen(/^(3D four up|3B dörtlü)$/,'11-3d-four-up',15000);
await duzen(/^(3D only|Yalnızca 3B)$/,'12-3d-only',15000);
console.log('hata',log.fail.slice(0,5)); console.log('konsol',log.console.filter(x=>x.startsWith('error')).slice(0,5));
await browser.close();
