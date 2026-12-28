const {chromium,webkit}=require('playwright-core');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const assert=require('node:assert/strict');
  const root=path.resolve('build/pwa');
  const counts=new Map();
  let update=false,corrupt=process.argv.includes('--fault');
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    let name=url.pathname.replace(/^\/human-atlas-zh\//,'')||'index.html';
    counts.set(name,(counts.get(name)||0)+1);
    const file=path.resolve(root,name);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
    if(name==='sw.js'&&update)return res.end(fs.readFileSync(file,'utf8').replace('VERSION="','VERSION="upgrade'));
    if(corrupt&&name.startsWith('models/body-0-'))return res.end('bad');
    fs.createReadStream(file).pipe(res);
  }).listen(0,'127.0.0.1');
  let browser;
  try{
    const safari=process.argv.includes("--webkit");
    browser=safari?await webkit.launch({headless:true}):await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const url=process.env.ATLAS_URL||'http://127.0.0.1:'+server.address().port+'/human-atlas-zh/';
    page.on('pageerror',e=>console.error('page:',e.message));
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))});
    page.on('requestfailed',req=>console.log(req.url(),req.failure()));
    const ready=async()=>{
      try{
        await page.locator('html[data-saved] #atlas-access').waitFor({timeout:process.env.ATLAS_URL?240000:30000});
        await page.locator('[data-do=mode3]').waitFor({timeout:30000});
      }catch(e){console.log((await page.locator('body').innerText()).slice(0,300));throw e}
    };
    if(process.argv.includes('--fallback'))await page.addInitScript(()=>{window.DecompressionStream=undefined});
    await page.goto(url);
    console.log('WebGL2',await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')));
    if(corrupt){
      await page.locator('#retry').waitFor();
      corrupt=false;
      await page.click('#retry');
    }
    await ready();
    console.log('Cached and rendered',url);
    await page.screenshot({path:'build/pwa-home.png'});
    await page.click('#atlas-access');
    await page.screenshot({path:'build/pwa-menu.png'});
    assert.match(await page.locator('#offline-state').innerText(),/已保存/);
    await page.click('#dismiss');
    if(!process.env.ATLAS_URL&&!safari){
      assert.equal([...counts].filter(([n])=>n.endsWith('.bin')).length,19);
      assert([...counts].filter(([n])=>n.endsWith('.bin')&&!n.startsWith('models/body-0-')).every(([,n])=>n===1));
      update=true;
      await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
      await page.locator('html[data-update]').waitFor({state:'attached'});
      await page.click('#atlas-access');
      await Promise.all([page.waitForEvent('load'),page.click('#upgrade')]);
      await ready();
      console.log('Updated');
    }
    await page.context().setOffline(true);
    await page.goto('about:blank');
    await page.goto(url+'?from=desktop');
    await ready();
    console.log('Offline reopen OK');
    const snap=async name=>{await page.waitForTimeout(500);await page.screenshot({path:path.join('build',name+'.png')})};
    if(process.argv.includes('--marks')){await require('./marks.cjs')(page,snap);assert.deepEqual(errors,[]);return}
    if(!process.argv.includes('--nerves')&&!process.argv.includes('--inspect'))await require('./profiles.cjs')(page,snap);
    if(process.argv.includes('--profiles')){assert.deepEqual(errors,[]);return}
    if(!process.argv.includes('--nerves'))await require('./inspect.cjs')(page,snap);
    if(process.argv.includes('--inspect')){assert.deepEqual(errors,[]);return}
    await require('./nerves.cjs')(page,snap);
    if(process.argv.includes('--nerves')){assert.deepEqual(errors,[]);return}
    if(safari){
      await page.click('[data-do=mode3]');
      await page.click('[data-do=step2]');
      await snap('webkit-squat');
    }else await require('./mobile.cjs')(page,snap);
    if(errors.length)throw Error(errors.join('\n'));
  }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
