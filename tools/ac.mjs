import {ac} from './ortak.mjs'; import {yukle} from './yukle.mjs'; import path from 'node:path';
export async function ciftTikla(page,studyText,mode='Basic Viewer'){
  await page.getByText('Confirm and hide').click().catch(()=>{});
  await page.getByText(studyText,{exact:true}).click(); await page.waitForTimeout(600);
  if(mode==='Basic Viewer' && await page.getByText('Temel görüntüleyici',{exact:true}).count()) mode='Temel görüntüleyici';
  for (const s of ['Skip all','Tümünü atla']) page.getByText(s).first().click({timeout:9000}).catch(()=>{});
  await page.getByText(mode,{exact:true}).first().click(); await page.waitForTimeout(6000);
  await page.getByText('Confirm and hide').click().catch(()=>{}); }
export async function baslat(opts){ const o=await ac(opts); await yukle(o.page,path.resolve('../demo-veri')); return o; }
if(process.argv[1].endsWith('ac.mjs')){ const {browser,page,log}=await baslat(); const t0=Date.now(); await ciftTikla(page,process.argv[2]||'BT sentetik - ilk');
 await page.screenshot({path:'../ekran/03-bt-temel.png'}); console.log(page.url()); console.log('süre',Date.now()-t0);
 console.log(log.console.slice(0,6)); console.log(await page.$$eval('button[data-tool],[data-cy*="tool"],[data-cy]',e=>[...new Set(e.map(x=>x.getAttribute('data-cy')))].slice(0,60).join(',')));
 await browser.close(); }
