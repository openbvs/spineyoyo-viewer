// Röntgende Cobb: bilinen sentetik uç plaklara CobbAngle çiz, viewer'ın açısını gerçek değerle karşılaştır
import {baslat,ciftTikla} from './ac.mjs'; import {aracSec,cizgi} from './yardim.mjs';
const H=1200,W=480,n=17,amp=1.0; const rows=[...Array(n)].map((_,i)=>110+i*(H-130-110)/(n-1));
const V=i=>{const z=i/(n-1);return {cx:W/2+amp*Math.sin(2*Math.PI*(z-0.1))*(1-0.2*z)*60, r:rows[i], t:amp*Math.cos(2*Math.PI*(z-0.1))*0.10*(1-0.2*z), w:46+8*z}};
const tilts=[...Array(n)].map((_,i)=>V(i).t); const ust=tilts.indexOf(Math.max(...tilts)), alt=tilts.indexOf(Math.min(...tilts));
const gercek=(Math.atan(V(ust).t)-Math.atan(V(alt).t))*180/Math.PI;
// üst uç omurun üst plağı (v=-18), alt uç omurun alt plağı (v=+18); plak: y = r + v + t*u
const plak=(i,v)=>{const a=V(i);return [-a.w+6,a.w-6].map(u=>[a.cx+u, a.r+v+a.t*u])};
const {browser,page}=await baslat(); await ciftTikla(page,'Rontgen sentetik');
await page.getByText('No, do not ask again').click().catch(()=>{});
const ekran=async pts=>page.evaluate(pts=>{const vp=window.cornerstone.getRenderingEngines()[0].getViewports()[0];const id=vp.getCurrentImageId();
  const r=vp.canvas.getBoundingClientRect(); return pts.map(p=>{const w=window.cornerstone.utilities.imageToWorldCoords(id,p);const c=vp.worldToCanvas(w);return [r.x+c[0],r.y+c[1]]})},pts);
const L1=await ekran(plak(ust,-18)), L2=await ekran(plak(alt,18));
await aracSec(page,'CobbAngle'); await cizgi(page,L1); await page.waitForTimeout(300); await cizgi(page,L2); await page.waitForTimeout(1200);
const olc=await page.evaluate(()=>window.cornerstoneTools.annotation.state.getAllAnnotations().filter(a=>a.metadata.toolName==='CobbAngle').map(a=>Object.values(a.data.cachedStats||{})[0]));
await page.mouse.move(5,500); await page.screenshot({path:'../ekran/17-dx-cobb.png'});
const v=olc[0]?.angle; console.log(JSON.stringify({ust_omur:ust+1,alt_omur:alt+1,gercek:+gercek.toFixed(2),viewer:v!=null?+v.toFixed(2):null,fark:v!=null?+(v-gercek).toFixed(2):null}));
await browser.close();
