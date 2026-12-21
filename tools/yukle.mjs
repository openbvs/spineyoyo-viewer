import {ac} from './ortak.mjs'; import fs from 'node:fs'; import path from 'node:path';
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.dcm')?[path.join(d,e.name)]:[])}
export async function yukle(page,dir){ await page.goto((process.env.SYV_URL||'http://127.0.0.1:3109')+'/local',{waitUntil:'networkidle'});
  const files=walk(dir); await page.locator('input[type=file]').first().setInputFiles(files); await page.waitForTimeout(4000); return files.length; }
if (process.argv[1].endsWith('yukle.mjs')){ const {browser,page,log}=await ac(); const n=await yukle(page,path.resolve('../demo-veri')); console.log('yüklendi',n);
 await page.screenshot({path:'../ekran/01-calisma-listesi.png'}); console.log((await page.innerText('body')).slice(0,900)); console.log(page.url()); await browser.close(); }
