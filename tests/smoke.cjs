// Optional local browser check. Requires Playwright and Chromium in the test environment.
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path');
const fs=require('fs');
const assert=require('assert');

async function run(){
 const screenshotDir=path.resolve(__dirname,'../.test-output');fs.mkdirSync(screenshotDir,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',args:['--allow-file-access-from-files','--no-sandbox']});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1365,height:768},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href);
  await page.waitForSelector('#worldCanvas');
  assert.equal(await page.title(),'Living Earth — Field Explorer');
  assert.equal(await page.locator('.side-panel').evaluate(el=>getComputedStyle(el).display),'none');
  assert.ok((await page.locator('#worldCanvas').boundingBox()).width>1200,'World has room to breathe');
  await page.locator('#mapButton').click();
  assert.equal(await page.locator('#modalBackdrop').isVisible(),true);
  await page.locator('[data-travel="meadow"]').click();
  await page.locator('#interactButton').click();
  assert.equal(await page.locator('#fieldTask').isVisible(),true,'Mission takes place in world');
  assert.equal(await page.locator('#modalBackdrop').isVisible(),false,'No click-through quiz modal');

  await page.keyboard.down('ArrowUp');await page.waitForTimeout(740);await page.keyboard.up('ArrowUp');
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(300);await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(3400);
  let stage=await page.locator('#fieldTaskStep').textContent();
  if(!stage.includes('RESTORE')){
    // Butterfly moves; the observation should remain forgiving, not require a pixel hunt.
    await page.keyboard.down('ArrowLeft');await page.waitForTimeout(260);await page.keyboard.up('ArrowLeft');
    await page.waitForTimeout(2800);stage=await page.locator('#fieldTaskStep').textContent();
  }
  assert.ok(stage.includes('RESTORE'),'Followed butterfly and reached planting stage; saw '+stage);

  // Move through the world to both soil beds; E uses the same interaction as Explore.
  await page.keyboard.down('ArrowDown');await page.waitForTimeout(540);await page.keyboard.up('ArrowDown');
  await page.keyboard.press('e');await page.waitForTimeout(100);
  await page.keyboard.down('ArrowLeft');await page.waitForTimeout(650);await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('e');await page.waitForTimeout(200);
  if(!(await page.locator('#monarch3d').count())){
    await page.keyboard.down('ArrowRight');await page.waitForTimeout(500);await page.keyboard.up('ArrowRight');
    await page.keyboard.press('e');await page.waitForTimeout(150);
  }
  assert.equal(await page.locator('#monarch3d').isVisible(),true,'3D specimen unlocked');
  const canvasPixels=await page.locator('#monarch3d').evaluate(c=>{const d=c.getContext('2d').getImageData(c.width/2|0,c.height/2|0,1,1).data;return [...d];});
  assert.ok(canvasPixels[3]>0,'3D model canvas rendered');
  await page.locator('#rotateRight').click();await page.locator('#zoomIn').click();
  await page.locator('#showPhoto').click();assert.equal(await page.locator('#photoPanel').isVisible(),true);
  await page.locator('#showModel').click();assert.equal(await page.locator('#modelPanel').isVisible(),true);
  await page.screenshot({path:path.join(screenshotDir,'desktop-v02.png')});
  await page.locator('#backWorld').click();
  await page.reload();
  assert.match(await page.locator('#miniProgress').textContent(),/1 of 6/,'Progress persisted');
  await page.locator('#mapButton').click();await page.locator('[data-travel="pond"]').click();await page.locator('#interactButton').click();
  assert.equal(await page.locator('#sampleProgress').isVisible(),true,'Other zones preserved');

  const mobile=await browser.newPage({viewport:{width:375,height:667},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  mobile.on('pageerror',e=>errors.push(e.message));
  await mobile.goto(pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href);
  assert.ok((await mobile.locator('#worldCanvas').boundingBox()).width>=375);
  assert.equal(await mobile.locator('#mapButton').isVisible(),true);
  assert.equal(await mobile.locator('.mobile-controls').isVisible(),true);
  assert.ok((await mobile.evaluate(()=>document.documentElement.scrollWidth))<=375,'No sideways scrolling');
  await mobile.screenshot({path:path.join(screenshotDir,'mobile-v02.png')});
  assert.deepEqual(errors,[],'Browser console errors');
  console.log('PASS: clean layout, in-world meadow, 3D monarch, real-photo switch, persistence, pond, mobile.');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exit(1);});
