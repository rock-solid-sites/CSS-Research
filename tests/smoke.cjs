const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 const results=[];
 fs.mkdirSync('evidence',{recursive:true});
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('file://'+process.cwd()+'/index.html');
  assert.equal(await page.locator('article').count(),5);
  assert.equal(await page.locator('.controls input,.controls select').count(),14);
  const statuses=await page.locator('article').evaluateAll(els=>els.map(el=>({id:el.id,parse:el.querySelector('.status').textContent,warning:getComputedStyle(el.querySelector('.warning')).display})));
  await page.locator('#grid-demo-control-0').fill('4');
  assert.equal(await page.locator('#grid-demo').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),4);
  await page.locator('#tool-demo-control-0').fill('200');
  assert.equal(await page.locator('#tool-demo').evaluate(el=>el.style.getPropertyValue('--width')),'200px');
  if(statuses[0].parse==='Syntax supported'){
   await page.locator('#corner-demo-control-0').fill('72');
   assert.equal(await page.locator('#corner-demo').evaluate(el=>el.style.getPropertyValue('--check')),'72px');
   await page.locator('.check-dot input').uncheck();
   assert.equal(await page.locator('.check-dot span').evaluate(el=>getComputedStyle(el).visibility),'hidden');
  }
  await page.locator('details').first().locator('summary').click();
  assert.match(await page.locator('pre[data-source="css-corner"]').textContent(),/border-shape: polygon/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow');
  assert.deepEqual(errors,[]);
  await page.screenshot({path:'evidence/gallery-'+width+'.png',fullPage:true});
  results.push({width,version:browser.version(),statuses,errors});
  await page.close();
 }
 fs.writeFileSync('evidence/report.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
