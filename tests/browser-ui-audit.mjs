import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const port=18765,base='http://127.0.0.1:'+port;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
  for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,50));}
  browser=await chromium.launch({headless:true});
  for(const width of [360,1280]){
    const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));

    await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    await page.goto(base+'/index.html');
    assert.equal(await page.getByText('APK not published yet',{exact:true}).isVisible(),true);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:'frontend-home-'+width+'.png',fullPage:true});
    await page.getByRole('link',{name:'View release status'}).click();
    assert.equal(await page.getByText('Download pending.',{exact:true}).isVisible(),true);
    const buffer=Buffer.from('abc');
    await page.locator('#apk').setInputFiles({name:'fixture.apk',mimeType:'application/octet-stream',buffer});
    await page.getByLabel('Published SHA-256 checksum').fill('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    await page.getByRole('button',{name:'Verify checksum'}).click();
    await page.waitForFunction(()=>document.querySelector('#verify-result').textContent.includes('Checksum matches'));
    await page.getByLabel('Published SHA-256 checksum').fill('0'.repeat(64));
    await page.getByRole('button',{name:'Verify checksum'}).click();
    await page.waitForFunction(()=>document.querySelector('#verify-result').textContent.includes('does not match'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:'frontend-download-'+width+'.png',fullPage:true});
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Mobile and desktop UI checks passed');
}finally{if(browser)await browser.close();server.kill();}
