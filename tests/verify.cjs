// Playwright. A fresh, offline context for each display. No external game services.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const pw=require('playwright');
const kind='orbit',slug='orbitrennen';
const engine=process.argv[2]||'chromium';
const file=path.resolve(__dirname,'..','index.html');
const url=pathToFileURL(file).href;
const sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
async function profile(browser,width,height,withoutGPU){
  const mobile=width<=420;
  const ctx=await browser.newContext({offline:true,viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    reducedMotion:withoutGPU?'reduce':'no-preference',acceptDownloads:true});
  const p=await ctx.newPage(),errors=[],network=[],workers=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('worker',()=>workers.push('worker'));
  p.on('request',req=>{if(/^https?:/.test(req.url()))network.push('request')});
  p.on('websocket',()=>network.push('socket'));
  if(withoutGPU)await p.addInitScript(()=>{
    const actual=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(name,...args){
      return name==='webgl2'?null:actual.call(this,name,...args);
    };
  });
  const control=s=>p.locator(s).first();
  const press=async s=>mobile?control(s).tap():control(s).click();
  const action=(key,within='')=>press(within+' [data-do="'+key+'"]');
  const cell=i=>'#fields [data-cell="'+i+'"]';
  const square=i=>press(cell(i));
  const esc=()=>p.keyboard.press('Escape');
  const has=async (sel,re)=>p.waitForFunction(([s,r])=>new RegExp(r).test(document.querySelector(s)?.textContent||''),[sel,re]);
  const shows=sel=>p.waitForSelector(sel);
  const title=re=>has('#turnbar h2',re);
  const closed=()=>p.waitForSelector('#sheet[open]',{state:'hidden'});
  const leave=async()=>{
    await press('#leave');
    if(await control('#sheet[open]').isVisible())await action('confirm');
    await shows('#homeView');
  };
  const play=async mode=>{
    await press('#'+mode);
    if(kind==='orbit'){
      await p.check('input[name=count][value="'+(mode==='bot'?2:4)+'"]');
      await press('#localSetup [type=submit]');
    }
    await shows('#match');
    assert.equal(await p.locator('#fields [tabindex="0"]').count(),1);
  };
  const fit=async()=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Seite breiter als Bildschirm');
    const missing=await p.evaluate(()=>Array.from(document.querySelectorAll('button,a')).filter(el=>{
      const r=el.getBoundingClientRect();return r.width&&r.height&&!el.textContent.trim()&&!el.getAttribute('aria-label');
    }).map(el=>el.outerHTML.slice(0,100)));
    assert.deepEqual(missing,[]);
  };
  try{
    await p.goto(url);await p.evaluate(()=>document.fonts.ready);await fit();
    const repo='https://github.com/GodModeAI2025/'+slug;
    assert.equal(await control('a.github').getAttribute('href'),repo);
    assert.equal(await control('a.github').getAttribute('target'),'_blank');
    await action('rules');await has('#sheetTitle','Spielregeln');
    assert.ok((await p.locator('#inside h3').count())>=5);
    await esc();await closed();
    await press('#sound');await shows('#sound[aria-pressed=true]');
    await press('#sound');await shows('#sound[aria-pressed=false]');
    await action('check');await has('#testRelay','Bereit|Fehlt');
    if(withoutGPU)await has('#testSurface','Ersatzansicht');
    await action('check','#inside');await has('#testRelay','Bereit|Fehlt');
    await action('mcp','#inside');await has('#inside','get_game_status');
    await press('#inside summary');await shows('#inside details[open]');await action('close','#sheet');
    await press('#host');
    await p.check('input[value=relay]');await has('#entryHint','n0');
    await p.check('input[value=direct]');await has('#entryHint','PeerJS');
    await press('#turnOptions summary');
    await p.fill('input[name=turn]','invalid');
    await press('#entry button[type=submit]');await has('#entryError','TURN');await esc();
    await press('#join');await p.fill('#inviteInput','INVALID');
    await press('#entry button[type=submit]');await has('#entryError','vollständigen');await esc();
    await play('shared');await fit();
    if(withoutGPU)assert.equal(await p.locator('#surface').isVisible(),false);
    const first=control('#fields [tabindex="0"]');
    await first.focus();const start=await first.getAttribute('data-cell');
    await p.keyboard.press('ArrowRight');
    assert.notEqual(await p.evaluate(()=>document.activeElement.dataset.cell),start);
    await p.keyboard.press('ArrowLeft');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.cell),start);
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-cell')),false);
    await action('restart');await esc();await shows('#match');
    await action('restart');await action('confirm');await shows('#match');
    await press('#leave');await action('close','#inside');await shows('#match');
    assert.equal(await p.locator('.piece').count(),12);
    assert.equal(await p.locator('.mark').count(),32);
    await press('.dice');await shows('.fly');
    assert.equal(await p.locator('.piece.can').count(),3);
    if(!mobile){
      await control('.fly').hover();
      await shows('.target.aiming[data-flight="0"]+.trajectory');
      assert.match(await control('.piece.can').getAttribute('aria-label'),/fliegen auf Feld/);
    }
    await press('.piece.can');await shows('.ledger li');
    await press('.rollButton');await shows('.fly');await press('.fly');
    await shows('.ledger li:nth-child(2)');
    await action('history');await has('.full-log','Rakete');await esc();
    await action('restart');await action('confirm');await shows('.rollButton');
    assert.equal(await p.locator('.ledger li').count(),0);
    await fit();await leave();
    await play('bot');
    assert.equal(await p.locator('.piece').count(),6);
    for(let i=0;i<20&&!workers.length;i++){
      await press('.rollButton');
      await p.waitForFunction(()=>document.querySelector('.fly,.rollButton')||document.querySelector('.on[data-player="1"]'));
      if(await control('.fly').isVisible()){
        await press('.fly');
        await shows('#fields[aria-busy="false"]');
      }
      if(await control('.on[data-player="1"]').isVisible())await shows('.ledger li:nth-child(2)');
      if(await control('.on[data-player="1"]').isVisible())break;
    }
    await shows('.rollButton');
    assert.ok(workers.length>=1);
    await fit();await leave();
    if(!workers.length)throw Error('Kein Computerzug im Worker beobachtet');
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    console.log(JSON.stringify({slug,engine,version:browser.version(),sha256,width,height,withoutGPU,workers:workers.length,network,errors}));
  }finally{await ctx.close()}
}
(async()=>{
  assert.ok(['chromium','webkit'].includes(engine));
  const options=engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{};
  const browser=await pw[engine].launch(options);
  try{
    for(const args of [[1360,840,false],[390,844,false],[320,676,true]])await profile(browser,...args);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
