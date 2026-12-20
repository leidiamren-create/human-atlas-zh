const assert=require('node:assert/strict');
module.exports=async(p,snap)=>{
 p.setDefaultTimeout(10000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const click=cmd=>p.locator('[data-do="'+cmd+'"]').click();
 const slider=p.locator('#study input');
 await click('mode3');
 for(let id=0;id<3;id++){
   await click('plan'+id);
   await click('step0');await click('go');await p.waitForTimeout(1100);assert(Number(await slider.inputValue())>0);
   await click('go');await click('rate');
   for(let k=0;k<4;k++){
     await click('step'+k);await p.waitForTimeout(250);
     assert(await p.locator('#study .steps .chosen').count()===1);
     if(k===2)await snap('sport'+id)
   }
   for(let k=1;k<=3;k++){await click('role'+k);await p.waitForTimeout(150)}
   await click('role3');
   await slider.evaluate(e=>{e.value=490;e.dispatchEvent(new Event('input',{bubbles:true}))});
   await p.waitForTimeout(300);
   if(id===2){await p.touchscreen.tap(195,222);assert.match(await p.locator(".cue").innerText(),/背阔肌/);console.log('pick:',await p.locator('.cue').innerText());assert.match(await p.locator('.study-pin').innerText(),/背阔肌/);await snap('pick')}
   await click('angle');
 }
 await p.setViewportSize({width:844,height:390});await click('plan1');await click('step2');await snap('sportwide');
 await click('exit');await p.setViewportSize({width:360,height:720});await snap('homesmall');
 await click('mode3');await click('step2');await snap('sportsmall');
 await click('exit');await click('mode1');await click('layer3');await snap('footdeep');await p.touchscreen.tap(165,324);await p.waitForTimeout(220);assert.equal(await p.locator('.study-pin').count(),1);await snap('foot-picked');await click('back');
 await click('mode2');await click('joint3');await click('back');
 await p.getByLabel('搜索解剖结构').click();
 const search=p.locator('input:not([type=range]):visible').first();
 for(let name of ['背阔肌','腹直肌','手第1蚓状肌','咬肌','趾短伸肌','足骨间背侧肌','咽下缩肌','坐骨神经','脊髓后角','肩胛背神经','前臂后皮神经','臀上神经','腓肠神经','脊神经后根','阔筋膜张肌','肱三头肌','翼外肌']){
   await search.fill(name);await p.waitForTimeout(200);let count=await p.getByText(new RegExp(name)).count();console.log(name,count);assert(count>0);
 }
 await snap('search5');await p.getByText(/左翼外肌上头/).first().click();await snap('detail5');assert.match(await p.locator('body').innerText(),/颞下颌/);await p.getByText('单独显示',{exact:true}).first().click();await snap('isolated');assert.deepEqual(errors,[]);console.log('PASS')
}
