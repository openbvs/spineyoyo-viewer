// Adres denemesi (Hocam kararı 21 Ara 2026): /  ana giriş · /studies  tetkik listesi · /viewer/…  görüntüleyici
import {ac} from './ortak.mjs'; import {ciftTikla} from './ac.mjs'; import fs from 'node:fs';
const K=process.env.SYV_URL||'http://127.0.0.1:3109', D=new URL('../demo-veri/',import.meta.url).pathname;
const yol=p=>{const u=new URL(p.url());return u.pathname+(u.search?u.search.slice(0,40):'')};
const metin=async p=>await p.innerText('body');
const sonuc={};
let {browser,page,log}=await ac();
await page.goto(K+'/',{waitUntil:'networkidle'}); await page.waitForTimeout(800);
sonuc['1 ana giriş']={adres:yol(page), cdDugmesi:await page.locator('#syv-cd-dugme').count()};
await page.goto(K+'/local',{waitUntil:'networkidle'}); await page.waitForTimeout(1200); sonuc['2 eski /local']={adres:yol(page)};
await page.locator('input[type=file]').nth(1).setInputFiles(D+'BT'); await page.getByText('BT sentetik - ilk').first().waitFor({timeout:60000}); await page.waitForTimeout(800);
// tek tetkik → doğrudan görüntüleyici mi?
sonuc['3 tek tetkik yüklendi']={adres:yol(page)};
await page.screenshot({path:'../ekran/adres/a-tek-tetkik.png'});
// logo → liste
await page.locator('a[href="/"]').first().click(); await page.waitForTimeout(1500);
sonuc['4 logo']={adres:yol(page), listede:(await metin(page)).includes('BT sentetik - ilk'), ekleDugmesi:await page.locator('#syv-ekle:not([hidden])').count()};
await page.screenshot({path:'../ekran/adres/b-liste.png'});
// + Film ekle → Dosya ya da zip seç (röntgen)
await page.locator('#syv-ekle-dugme').click(); await page.waitForTimeout(300); await page.screenshot({path:'../ekran/adres/c-ekle-menu.png'});
const [fc]=await Promise.all([page.waitForEvent('filechooser'), page.locator('#syv-ekle-menu [data-is="dosya"]').click()]);
await fc.setFiles(fs.readdirSync(D+'Rontgen').map(f=>D+'Rontgen/'+f)); await page.waitForTimeout(3000);
let t=await metin(page); sonuc['5 film ekle']={adres:yol(page), bt:t.includes('BT sentetik - ilk'), rontgen:/Rontgen sentetik|SENTETIK/i.test(t)&&t.includes('DX')};
// listeye sürükle-bırak (MR)
const mr=fs.readdirSync(D+'MR').slice(0,40).map(f=>[f,fs.readFileSync(D+'MR/'+f).toString('base64')]);
await page.evaluate(m=>{const d=new DataTransfer();for(const [a,b] of m)d.items.add(new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],a));
  for(const e of ['dragover','drop'])window.dispatchEvent(new DragEvent(e,{dataTransfer:d,bubbles:true,cancelable:true}));},mr);
await page.waitForTimeout(4000); t=await metin(page);
sonuc['6 listeye bırak']={adres:yol(page), bt:t.includes('BT sentetik - ilk'), mr:t.includes('MR sentetik'), dx:t.includes('DX')};
await page.screenshot({path:'../ekran/adres/d-liste-uc-tetkik.png'});
// görüntüleyiciye gir, "listeye dön" (OHIF geri oku) → /studies
await ciftTikla(page,'BT sentetik - ilk'); await page.waitForTimeout(2500); sonuc['7 görüntüleyici']={adres:yol(page)};
const geri=page.locator('[data-cy="return-to-work-list"], button[aria-label*="eri"], button[aria-label*="ack"]').first();
if (await geri.count()) { await geri.click(); await page.waitForTimeout(1500); sonuc['8 geri oku']={adres:yol(page), listede:(await metin(page)).includes('MR sentetik')}; }
else sonuc['8 geri oku']='düğme bulunamadı';
// yenile → ana giriş + not
await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(1500);
sonuc['9 liste yenilendi']={adres:yol(page), not:await page.evaluate(()=>document.getElementById('syv-durum')?.textContent)};
sonuc.konsolHata=log.console.filter(x=>x.startsWith('error')).length; sonuc.agHata=log.fail.slice(0,3);
for (const [k,v] of Object.entries(sonuc)) console.log(k.padEnd(22), JSON.stringify(v));
await browser.close();
