import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
export function chromePath(){ const base=path.join(os.homedir(),'Library/Caches/ms-playwright'); const d=fs.readdirSync(base).filter(x=>x.startsWith('chromium-')).sort((a,b)=>+b.split('-')[1]-+a.split('-')[1]);
  for(const x of d){ const p=path.join(base,x,'chrome-mac-arm64','Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'); if(fs.existsSync(p)) return p; } throw new Error('chromium yok'); }
export async function ac(opts={}){ const browser=await chromium.launch({executablePath:chromePath(),headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
  const ctx=await browser.newContext({viewport:opts.viewport||{width:1600,height:950},deviceScaleFactor:1,hasTouch:!!opts.dokunmatik}); const page=await ctx.newPage();
  const log={console:[],req:[],fail:[]}; page.on('console',m=>{if(['error','warning'].includes(m.type()))log.console.push(m.type()+': '+m.text().slice(0,200))});
  page.on('request',r=>log.req.push({u:r.url(),m:r.method(),size:(r.postData()||'').length})); page.on('pageerror',e=>log.fail.push(String(e).slice(0,200)));
  return {browser,ctx,page,log}; }
