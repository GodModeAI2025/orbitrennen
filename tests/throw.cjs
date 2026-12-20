// Playwright. Inject known dice only in the isolated local table. Network tests use real rolls.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright');
const {pathToFileURL}=require('node:url');
const engine=process.argv[2]||'chromium',live=process.argv.includes('--pages');
const file=path.resolve(__dirname,'../index.html'),bytes=fs.readFileSync(file);
const url=live?'https://godmodeai2025.github.io/orbitrennen/':pathToFileURL(file).href;
const sha256=require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const evidence=process.env.THROW_IMAGES;
const save=async(p,id)=>{
  if(evidence)await p.screenshot({path:path.join(evidence,engine+'-'+id+'.png')});
};
async function run(browser,width,reduce){
  const ctx=await browser.newContext({locale:'de-DE',viewport:{width,height:width<500?760:860},
    reducedMotion:reduce?'reduce':'no-preference',hasTouch:width<500,isMobile:width<500,offline:!live});
  const errors=[];
  const open=async()=>{
    const p=await ctx.newPage();p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));
    const r=await p.goto(url);assert((await r.body()).equals(bytes));
    await p.waitForSelector('#homeView');return p;
  };
  try{
    const p=await open();
    await p.click('#shared');await p.check('input[name=count][value="2"]');
    await p.click('#localSetup [type=submit]');await p.waitForSelector('.dice.roll');
    await p.evaluate(()=>{
      const system=crypto.getRandomValues.bind(crypto);
      window.values=[];window.frameLog=[];window.calls=0;
      crypto.getRandomValues=data=>{
        if(data instanceof Uint32Array&&data.length===1&&values.length){
          calls++;data[0]=values.shift()-1;return data;
        }
        return system(data);
      };
      const $=s=>document.querySelector(s);
      let start;
      window.inspect=()=>{
        if(!start)return;
        const cube=$('.dice');
        if(!cube)return;
        const stamp={
          ms:Math.round(performance.now()-start),
          spinning:cube.classList.contains('tossing'),busy:$('#fields').ariaBusy,
          area:cube.querySelector('.throw-cube')?.getBBox().width,
          pips:cube.querySelectorAll('circle').length,label:cube.getAttribute('aria-label'),
          action:!!$('.fly,.target,.can,.rollButton,.dice.roll'),
          title:document.title,spoken:$('#announce').textContent,
          moves:$('.ledger').textContent,player:$('.person.on').dataset.player,
          spinningFx:!!cube.getAnimations({subtree:true}).length
        };
        frameLog.push(stamp);
        if(!stamp.spinning)start=null;
      };
      addEventListener('click',event=>{
        if(event.target.closest('[data-do=roll]'))start=performance.now();
      },true);
      new MutationObserver(inspect).observe($('#fields'),{childList:true});
    });
    const output=[];
    // Five bonus rolls, then a short move to 31, the opponent's launch and a blocked five.
    for(const [index,value] of [6,6,6,6,6,2,1,5,4].entries()){
      const pass=index===7,last=index===8;
      const before=await p.evaluate(v=>{
        values.push(v);frameLog.length=0;
        return {moves:document.querySelector('.ledger').textContent,player:document.querySelector('.person.on').dataset.player};
      },value);
      const button=p.locator(index%2?'.rollButton':'.dice.roll');
      const keyboard=width>500&&index%2;
      if(keyboard){await button.focus();await p.keyboard.press('Enter')}
      else if(width<500)await button.tap();
      else await button.click();
      await p.waitForSelector('.dice.tossing');
      if(!index)await save(p,width+'-roll');
      const middle=await p.evaluate(async()=>{
        const req=indexedDB.open('orbitrennen-partien-v1');
        const read=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
        const db=await read(req);
        for(let i=0;i<80;i++){
          const [row]=await read(db.transaction('partien').objectStore('partien').getAll());
          if(row?.model.s.throws===calls){
            db.close();inspect();
            return {roll:row.model.s.roll,pass:row.model.s.last?.pass?row.model.s.last.die:null,throws:calls};
          }
          await new Promise(resolve=>setTimeout(resolve,8));
        }
        db.close();return null;
      });
      assert(middle);assert.equal(middle.throws,index+1);assert.equal(pass?middle.pass:middle.roll,value);
      if(!index)await p.locator('.dice.tossing').click({force:true});
      await p.waitForTimeout(140);await p.evaluate(()=>inspect());
      if(!index)await save(p,width+'-mid');
      if(last){
        assert(await p.locator('.dice.tossing').isVisible());
        if(engine==='chromium'){
          const cdp=await ctx.newCDPSession(p);
          const crash=p.waitForEvent('crash');cdp.send('Page.crash').catch(()=>{});await crash;
        }else await p.close();
        const q=await open();
        await q.click('#rescue');await q.click('[data-do=resume]');
        await q.waitForSelector('.fly');
        assert.equal(await q.locator('.die circle').count(),value);
        assert.equal(await q.locator('.rollButton').count(),0);
        assert.equal(await q.locator('.ledger').textContent(),before.moves);
        await q.locator('.fly').first().click();await q.waitForSelector('.rollButton');
        assert.match(await q.locator('.ledger li').first().textContent(),/4 · Rakete/);
        output.push({value,resumed:true,via:engine==='chromium'?'Page.crash':'page.close'});
        break;
      }
      await p.waitForSelector(pass?'.rollButton':'.fly');
      const frames=await p.evaluate(()=>frameLog);
      const final=frames.pop();
      assert(frames.length>=3,JSON.stringify(frames));
      for(const row of frames){
        assert(row.spinning&&row.area>65&&row.pips===0&&!row.action,JSON.stringify(row));
        assert.equal(row.busy,'true');assert.equal(row.label,'Würfel rollt');
        assert.equal(row.moves,before.moves);assert.equal(row.player,before.player);
        assert(!/\b[1-6]\b|Ziehen|Kein Zug/.test(row.title+' '+row.spoken),JSON.stringify(row));
      }
      assert.equal(frames.some(f=>f.spinningFx),!reduce);
      assert(!final.spinning&&final.action&&final.ms>=650,JSON.stringify(final));
      assert.equal(final.pips,value);assert.equal(final.busy,'false');assert.equal(final.spinningFx,false);
      if(pass){assert.notEqual(final.player,before.player);assert.match(final.moves,/5 · Kein Ziel frei/)}
      else{
        assert.match(final.title,new RegExp('Eine '+value+' '));
        assert.equal(final.player,before.player);
        assert.equal(final.moves,before.moves);
        if(keyboard)assert(await p.locator('.fly').first().evaluate(f=>f===document.activeElement));
        if(!index)await save(p,width+'-final');
        await p.locator('.fly').first().click();
        await p.waitForSelector('.rollButton');
      }
      output.push({value,pass,samples:frames.length,ms:final.ms,fx:frames.some(f=>f.spinningFx)});
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,version:browser.version(),live,width,reduce,sha256,output}));
  }finally{await ctx.close()}
}
(async()=>{
  const b=await pw[engine].launch({headless:true,...engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}});
  try{for(const width of [1240,390,320])await run(b,width,width===320)}
  finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
