export async function aracSec(page,ad){ // ad: Length | Probe | CobbAngle | EllipticalROI | Angle ...
  const dogrudan=page.locator(`[data-cy="${ad}-btn"]`);
  if(await dogrudan.count() && await dogrudan.first().isVisible()){ await dogrudan.first().click(); return; }
  for(const sec of ['MeasurementTools-split-button-secondary','MoreTools-split-button-secondary']){
    await page.locator(`[data-cy="${sec}"]`).click(); await page.waitForTimeout(300);
    const it=page.locator(`[data-cy="${ad}"]`); if(await it.count()){ await it.first().click(); await page.waitForTimeout(300); return; }
    await page.keyboard.press('Escape'); }
  throw new Error('araç yok '+ad); }
export async function cizgi(page,pts,{adim=8}={}){ // tıkla-sürükle ile çizgi
  await page.mouse.move(pts[0][0],pts[0][1]); await page.mouse.down(); 
  for(let i=1;i<pts.length;i++){ await page.mouse.move(pts[i][0],pts[i][1],{steps:adim}); }
  await page.mouse.up(); await page.waitForTimeout(250); }
export async function tikla(page,pts){ for(const [x,y] of pts){ await page.mouse.move(x,y,{steps:4}); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(200);} }
export async function vp(page,i=0){ const b=await page.locator('[data-cy="viewport-pane"]').nth(i).boundingBox(); return b; }
export async function kaydir(page,x,y,n){ await page.mouse.move(x,y); for(let i=0;i<Math.abs(n);i++){ await page.mouse.wheel(0,n>0?100:-100); await page.waitForTimeout(40);} }
