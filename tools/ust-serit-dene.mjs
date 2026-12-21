// Liste sayfası üst satırı: logo · başlık · Görünüm · + Film ekle · sağ simgeler çakışıyor mu (genişlik başına)
import {ac} from './ortak.mjs';
const K=process.env.SYV_URL||'http://127.0.0.1:3109', D=new URL('../demo-veri/',import.meta.url).pathname;
const {browser,page}=await ac();
await page.goto(K+'/',{waitUntil:'networkidle'}); await page.waitForTimeout(800);
await page.locator('input[type=file]').nth(1).setInputFiles(D+'BT'); await page.waitForURL(/studies/,{timeout:60000}); await page.waitForTimeout(1500);
let kotu=0;
for (const w of [360,390,566,700,768,900,1024,1280,1440]) {
  await page.setViewportSize({width:w,height:800}); await page.waitForTimeout(700);
  const r=await page.evaluate(()=>{
    const kut=e=>{if(!e||!e.offsetParent&&e.id!=='syv-ekle')return null;const b=e.getBoundingClientRect();return b.width&&b.top<70?{l:b.left,r:b.right,t:b.top,b:b.bottom}:null};
    const bul=f=>[...document.querySelectorAll('*')].find(f);
    const o={logo:kut(document.querySelector('a[href="/"]')),
      baslik:kut(bul(e=>e.childElementCount===0&&/^(Tetkik listesi|Study list)$/.test(e.textContent.trim()))),
      gorunum:kut([...document.querySelectorAll('button')].find(b=>/Görünüm|View/.test(b.textContent)&&b.getBoundingClientRect().top<70)),
      ekle:kut(document.getElementById('syv-ekle-dugme')), fab:(()=>{const b=document.getElementById('syv-ekle-dugme')?.getBoundingClientRect();return b?{alt:Math.round(innerHeight-b.bottom),sag:Math.round(innerWidth-b.right)}:null})()};
    [...document.querySelectorAll('button')].filter(b=>{const x=b.getBoundingClientRect();return x.top<70&&x.width&&x.left>innerWidth/2&&b.id!=='syv-ekle-dugme'&&!/Görünüm|View/.test(b.textContent)}).forEach((b,i)=>o['sag'+i]=kut(b));
    const k=Object.entries(o).filter(([a,v])=>v&&a!=='fab'), c=[];
    for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const [a,A]=k[i],[b,B]=k[j]; if(A.l<B.r-1&&B.l<A.r-1&&A.t<B.b-1&&B.t<A.b-1)c.push(a+'×'+b)}
    return {fab:o.fab,cakisma:c, tasma:document.documentElement.scrollWidth>innerWidth};
  });
  if(r.cakisma.length||r.tasma)kotu++;
  console.log(String(w).padEnd(5), JSON.stringify(r));
  await page.screenshot({path:`../ekran/adres/ust-${w}.png`});
}
console.log('sorunlu genişlik', kotu); await browser.close();
