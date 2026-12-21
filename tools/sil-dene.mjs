// Ölçüm silme yollarını ölç: Delete tuşu, sağ tık "İşareti sil", ölçüm paneli, geri al, görünür Sil + Tümünü sil
import {baslat,ciftTikla} from './ac.mjs'; import {aracSec,cizgi,vp} from './yardim.mjs';
const {browser,page,log}=await baslat({viewport:{width:+(process.env.W||1440),height:+(process.env.H||900)}}); await ciftTikla(page,'Rontgen sentetik');
await page.getByText('No, do not ask again').click().catch(()=>{});
const say=()=>page.evaluate(()=>window.cornerstoneTools.annotation.state.getAllAnnotations().length);
const b=await vp(page); const cx=b.x+b.width/2, cy=b.y+b.height/2;
const ciz=async(dy=0)=>{ await aracSec(page,'Length'); await cizgi(page,[[cx-80,cy+dy],[cx+80,cy+dy]]); await page.waitForTimeout(400); };
const sonuc={};
const sifirla=()=>page.evaluate(()=>{window.cornerstoneTools.annotation.state.removeAllAnnotations(); window.cornerstone.getRenderingEngines()[0].render();});
const yol=async(ad,fn)=>{ try{ await sifirla(); await page.waitForTimeout(300); const bas=await say(); await ciz(); const secili=await page.evaluate(()=>window.cornerstoneTools.annotation.selection.getAnnotationsSelected().length); const once=await say(); await fn(); await page.waitForTimeout(600); sonuc[ad]={bas,once,secili,sonra:await say()}; }catch(e){ sonuc[ad]={hata:e.message.slice(0,120)}; } await page.keyboard.press('Escape').catch(()=>{}); };
const sec=async()=>{ await aracSec(page,'WindowLevel').catch(()=>{}); await page.mouse.click(cx,cy); await page.waitForTimeout(300); };
if(!process.env.SADECE_YENI){
await yol('backspace',async()=>{ await sec(); await page.keyboard.press('Backspace'); });
await yol('delete_tusu',async()=>{ await sec(); await page.keyboard.press('Delete'); });
await yol('backspace2',async()=>{ await sec(); await page.keyboard.press('Backspace'); });
await yol('delete2',async()=>{ await sec(); await page.keyboard.press('Delete'); });
await yol('sag_tik',async()=>{ await page.mouse.click(cx,cy,{button:'right'}); await page.waitForTimeout(500); const m=page.getByText(/İşareti sil|Delete Annotation|Delete measurement/).first(); await m.click({timeout:3000}); });
await yol('geri_al',async()=>{ await page.keyboard.press('Backspace'); await page.waitForTimeout(400); sonuc.geri_al_ara=await say(); await page.mouse.click(cx,cy+200); await page.keyboard.press('Meta+z'); await page.waitForTimeout(500); sonuc.mac_geri=await say(); await page.keyboard.press('Backspace').catch(()=>{}); await page.evaluate(()=>{window.cornerstoneTools.annotation.state.removeAllAnnotations();}); await page.waitForTimeout(300); await ciz(); await page.keyboard.press('Backspace'); await page.waitForTimeout(400); await page.mouse.click(cx,cy+200); await page.keyboard.press('Control+z'); });
}
// görünür düğmeler (varsa)
await yol('sil_dugmesi',async()=>{ await sec(); await page.locator('#syv-olcum-sil').click({timeout:3000}); });
await yol('tumunu_sil',async()=>{ await ciz(-60); page.once('dialog',d=>{sonuc.onay_metni=d.message(); d.accept();}); await page.locator('#syv-olcum-tumu').click({timeout:3000}); });
sonuc.hatalar=log.console.filter(x=>/error/i.test(x)).slice(0,3);
await page.screenshot({path:'../ekran/30-olcum-sil.png'});
console.log(JSON.stringify(sonuc)); await browser.close();
