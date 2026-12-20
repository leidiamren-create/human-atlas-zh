const {chromium}=require('playwright-core');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const root=path.resolve('build/assets/web');
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+(req.url==='/'?'/index.html':req.url));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  }).listen(0,'127.0.0.1');
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    if(process.argv[2]){
      await page.context().setOffline(true);
      await page.goto(require('node:url').pathToFileURL(path.resolve(process.argv[2])).href);
    }else await page.goto('http://127.0.0.1:'+server.address().port);
    await page.locator('[data-do=mode3]').waitFor();
    const snap=async name=>{await page.waitForTimeout(500);await page.screenshot({path:path.join('build',name+'.png')})};
    await require('./mobile.cjs')(page,snap);
    if(errors.length)throw Error(errors.join('\n'));
  }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
