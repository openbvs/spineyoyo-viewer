// Görüntüleyici üst satırı: her genişlikte tüm düğmeler ekranda mı, çakışan var mı; uyarı/Hasta çevirisi
import {ac} from './ortak.mjs';
const K=process.env.SYV_URL||'http://127.0.0.1:3109', D=new URL('../demo-veri/',import.meta.url).pathname; const {browser,page}=await ac();
await page.goto(K+'/',{waitUntil:'networkidle'});
await page.locator('input[type=file]').nth(0).setInputFiles(D+'Rontgen/DX_AP.dcm'); await page.waitForURL(/viewer/); await page.waitForTimeout(4000);
let kotu=0;
for (const w of [360,390,430,566,768,1024,1440]) { await page.setViewportSize({width:w,height:760}); await page.waitForTimeout(700);
  const r=await page.evaluate(()=>{
    const b=[...document.querySelectorAll('button,[data-cy$="-btn"]')].filter(x=>{const r=x.getBoundingClientRect();return r.width>8&&r.top<100&&r.bottom>0}).map(x=>{const r=x.getBoundingClientRect();return {ad:x.getAttribute('data-cy')||x.textContent.trim().slice(0,12)||'?',l:r.left,r:r.right,t:r.top,b:r.bottom,ic:x.closest('.syv-arac-kap')}});
    const disari=b.filter(x=>!x.ic&&(x.l<-1||x.r>innerWidth+1)).map(x=>x.ad);
    const c=[];for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const A=b[i],B=b[j];if(A.ic&&B.ic)continue;if(A.l<B.r-2&&B.l<A.r-2&&A.t<B.b-2&&B.t<A.b-2&&!(A.l>=B.l&&A.r<=B.r)&&!(B.l>=A.l&&B.r<=A.r))c.push(A.ad+'×'+B.ad)}
    const hasta=[...document.querySelectorAll('div')].some(d=>d.childElementCount===0&&d.textContent.trim()==='Hasta'&&d.getBoundingClientRect().top<100);
    const g=document.querySelector('.syv-ust-sol')||document.querySelector('[data-cy="return-to-work-list"]');const gr=g?.getBoundingClientRect();const geri=!!gr&&gr.left>=0&&gr.width>0;
    return {disari,cakisma:c,hasta,geriOk:geri,sayfaTasma:document.documentElement.scrollWidth>innerWidth};
  });
  if(r.disari.length||r.cakisma.length||r.sayfaTasma||!r.geriOk)kotu++;
  console.log(String(w).padEnd(5),JSON.stringify(r)); await page.screenshot({path:`../ekran/adres/gor-ust-${w}.png`,clip:{x:0,y:0,width:w,height:110}});
}
console.log('sorunlu genişlik',kotu); await browser.close();
