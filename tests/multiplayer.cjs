// Start a complete table in separate contexts. By default only signaling is local and simulated.
// --direct and --relay opt in to external services. --pages loads the public site and checks its bytes.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require('playwright');
const kind='orbit',slug='orbitrennen';
const flags=new Set(process.argv.slice(2));
const external=flags.has('--direct')||flags.has('--relay');
const relay=flags.has('--relay'),pages=flags.has('--pages');
const file=path.resolve(__dirname,'..','index.html');
const bytes=fs.readFileSync(file);
const origin='https://godmodeai2025.github.io/'+slug+'/';
const url=pages?origin:pathToFileURL(file).href;
const sha256=require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const engine=flags.has('--webkit')?webkit:chromium;
let guestBrowser;
const seats=kind==='orbit'?4:2;
const broker=new Map();
const errors=[],attempts=[];
const locator=(pg,s)=>pg.locator(s).first();
const button=(pg,k,parent='')=>locator(pg,parent+' [data-do="'+k+'"]').click();
const cell=(pg,i)=>pg.click('#fields [data-cell="'+i+'"]');
const confirm=async(pg,selector,part)=>{
  try{await pg.waitForFunction(([s,text])=>document.querySelector(s)?.textContent.includes(text),[selector,part])}
  catch{throw Error('Fehlender Testtext '+part+' in '+selector)}
};
const table=[];
const all=(selector,text)=>Promise.all(table.map(pg=>confirm(pg,selector,text)));
async function open(browser,seat){
  if(seat>0&&guestBrowser)browser=guestBrowser;
  const ctx=await browser.newContext({viewport:seat%2?{width:390,height:844}:{width:1280,height:890},isMobile:!!(seat%2),hasTouch:!!(seat%2),reducedMotion:seat<2?'no-preference':'reduce'});
  if(!external){
    await ctx.routeWebSocket(/^wss:\/\/0\.peerjs\.com\//,ws=>{
      const id=new URL(ws.url()).searchParams.get('id');
      broker.set(id,ws);
      ws.onClose(()=>{if(broker.get(id)===ws)broker.delete(id)});
      ws.onMessage(data=>{
        const packet=JSON.parse(data);
        if(['OFFER','ANSWER','CANDIDATE'].includes(packet.type)){
          broker.get(packet.dst)?.send(JSON.stringify({...packet,src:id}));
        }
      });
      ws.send(JSON.stringify({type:'OPEN'}));
    });
    await ctx.addInitScript(()=>{
      const Base=window.RTCPeerConnection;
      window.RTCPeerConnection=class extends Base{
        constructor(){super({iceServers:[]})}
      };
    });
  }
  const pg=await ctx.newPage();
  pg.setDefaultTimeout(25000);
  pg.on('pageerror',err=>errors.push(err.message));
  pg.on('request',req=>{
    if(!pages&&/^https?:/.test(req.url()))attempts.push('HTTP');
  });
  const resp=await pg.goto(url);
  if(pages){
    assert.equal(resp.status(),200);
    assert.ok((await resp.body()).equals(bytes),'Die veröffentlichte Seite entspricht nicht dem lokalen Stand.');
  }
  return pg;
}
async function run(browser){
  const host=await open(browser,0);
  table.push(host);
  await host.click('#host');
  await host.fill('#nickname','Alex');
  if(flags.has('--recover'))await require('./recovery.cjs').setup(host,flags,kind);
  if(relay)await host.check('input[value=relay]');
  await host.click('#entry button[type=submit]');
  await host.waitForSelector('#roomCode');
  const code=await host.textContent('#roomCode');
  assert.equal(code.length,relay?82:17);
  assert(await locator(host,'[data-do=start]').isDisabled());
  await button(host,'qr','#lobby');
  assert(await locator(host,'#qrbox svg').isVisible());
  await host.keyboard.press('Escape');
  for(let i=1;i<seats;i++){
    const pg=await open(browser,i);
    table.push(pg);
    if(i===1){
      await pg.evaluate(value=>{location.hash='raum='+value},code);
      assert((await pg.locator('#inviteInput').inputValue())===code);
    }else{
      await pg.click('#join');
      await pg.fill('#inviteInput',i===2?code:origin+'#raum='+code);
    }
    await pg.fill('#nickname',['Alex','Bea','Chris','Dani'][i]);
    await pg.click('#entry button[type=submit]');
    await all('#lobby',String(i+1)+' von '+seats+' verbunden');
    if(i<seats-1)assert(await locator(host,'[data-do=start]').isDisabled());
  }
  if(flags.has('--recover')&&kind==='chess'&&(flags.has('--time')||flags.has('--flag'))){
    await button(table[1],'ready','#lobby');
    await host.waitForSelector('[data-do=start]:enabled');
  }
  assert(await locator(host,'[data-do=start]').isEnabled());
  await button(host,'start');
  await Promise.all(table.map(pg=>pg.waitForSelector('#fields [data-cell]')));
  const guest=table[1];
  const seatEngines=table.map(p=>p.context().browser().browserType().name());
  assert.equal(seatEngines.length,seats);
  for(const name of seatEngines.slice(1))assert.equal(name!==seatEngines[0],flags.has('--mixed'));
  console.log(JSON.stringify({seatEngines,guestRelease:(guestBrowser||browser).version()}));
  if(flags.has('--recover')){
    const proof=await require('./recovery.cjs').exercise({table,cell,button,confirm,all,host,guest,flags,relay,code,url,slug,kind,engine,bytes});
    assert.deepEqual(errors,[]);
    if(!pages&&!external)assert.deepEqual(attempts,[]);
    console.log(JSON.stringify({slug,sha256,engine:engine.name(),version:browser.version(),seats,source:pages?'Pages':'file',
      connection:relay?'Relay':external?'WebRTC':'WebRTC / local signaling',proof,errors}));
    return;
  }
  // Inspect the guest's view in this same click, before a network reply can arrive.
  for(const pg of table.slice(1))await pg.evaluate(()=>{
    window.turnChecks=[];
    window.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button?.matches('.square.aim,.square.can,.dice.roll,.fly'))return;
      const label=button.matches('.aim')?'Schuss':button.matches('.dice')?'Wurf':button.matches('.fly')?'Flug':'Zug';
      window.addEventListener('click',()=>{
        const fields=document.querySelector('#fields');
        const status=document.querySelector('#turnbar h2').textContent;
        const offers=document.querySelectorAll('#fields .aim,#fields .can,#fields .dice.roll,#quick .fly,#quick .rollButton').length;
        window.turnChecks.push({label,offers,busy:fields.getAttribute('aria-busy'),status});
      },{once:true});
    },true);
  });
  // Check all four views, including the two observers, in the mutation that changes each board.
  await Promise.all(table.map(pg=>pg.evaluate(()=>{
    window.rollWatch={};
    const one=s=>document.querySelector(s);
    window.watchNext=()=>{
      window.rollWatch={start:one('.ledger').textContent,player:one('.person.on').dataset.player,
        status:one('#announce').textContent,frames:0,leak:false,settled:false};
    };
    new MutationObserver(()=>{
      const w=window.rollWatch;
      if(!w.player||w.settled)return;
      if(one('.dice.tossing')){
        w.frames++;
        if(one('.die circle,.fly,.target,.can,.rollButton,.dice.roll')||
          !one('.throw-cube path')||one('#fields').ariaBusy!=='true'||
          one('.ledger').textContent!==w.start||one('.person.on').dataset.player!==w.player||
          /Würfel zeigt|Eine [1-6]|Kein Zug/.test(document.title+one('#announce').textContent+one('.dice').ariaLabel))w.leak=true;
      }else if(one('.die circle')){
        w.settled=true;
        w.result=document.querySelectorAll('.die circle').length;
      }
    }).observe(one('#fields'),{childList:true});
  })));
  const acted=new Set(),rolls=[];
  for(let j=0;j<90&&acted.size<seats;j++){
    const id=Number(await host.locator('.person.on').getAttribute('data-player'));
    const pg=table[id];
    const before=await host.locator('.ledger').textContent();
    await Promise.all(table.map(p=>p.evaluate(()=>watchNext())));
    await pg.click('.dice.roll');
    await Promise.all(table.map(p=>p.waitForFunction(()=>rollWatch.settled)));
    const observations=await Promise.all(table.map(p=>p.evaluate(()=>rollWatch)));
    for(const result of observations){
      assert(!result.leak&&result.frames>=1,JSON.stringify(result));
      assert(result.result>=1&&result.result<=6);
      assert.equal(result.result,observations[0].result);
    }
    rolls.push({by:id,observed:observations.length,result:observations[0].result});
    await pg.waitForFunction(old=>document.querySelector('.fly')||document.querySelector('.ledger').textContent!==old,before);
    if(await pg.locator('.fly').count())await locator(pg,'.fly').click();
    await Promise.all(table.map(p=>p.waitForFunction(old=>document.querySelector('.ledger').textContent!==old,before)));
    const events=await Promise.all(table.map(p=>p.textContent('.ledger li:first-child')));
    assert.equal(new Set(events).size,1);
    acted.add(id);
  }
  assert.equal(acted.size,4);console.log(JSON.stringify({rolls}));
  const old=await host.locator('.ledger').textContent();
  await guest.click('#leave');await button(guest,'confirm');
  await confirm(host,'#turnbar','pausiert');
  await guest.click('#join');await guest.fill('#inviteInput',code);
  await guest.click('#entry button[type=submit]');
  await all('#turnbar','würfel');
  for(const pg of table)assert.equal(await pg.locator('.ledger').textContent(),old);
  if(flags.has('--concurrent-rematch')){
    // Finish a real four-player game using the normal dice and move controls.
    let turns=0;
    for(;turns<1800;turns++){
      if(await host.locator('.bigresult').count())break;
      const id=Number(await host.locator('.person.on').getAttribute('data-player'));
      const pg=table[id];
      const before=await host.locator('.ledger').textContent();
      await pg.click('.dice.roll');
      await pg.waitForFunction(old=>document.querySelector('.fly')||document.querySelector('.ledger').textContent!==old,before);
      if(await pg.locator('.fly').count())await locator(pg,'.fly').click();
      await Promise.all(table.map(p=>p.waitForFunction(old=>document.querySelector('.ledger').textContent!==old,before)));
      const events=await Promise.all(table.map(p=>p.textContent('.ledger li:first-child')));
      assert.equal(new Set(events).size,1);
    }
    await Promise.all(table.map(p=>p.waitForSelector('.bigresult')));
    for(const seat of table.slice(2)){
      await button(seat,'again','#sheet');
      await host.waitForFunction(i=>document.querySelector('[data-player="'+i+'"]')?.textContent.includes('Revanche zugesagt'),table.indexOf(seat));
    }
    await require('./recovery.cjs').concurrentRematch({host,guest,button,url,slug,all});
    console.log(JSON.stringify({turns,rematch:2}));
  }
  const guestActions=[];
  for(const pg of table.slice(1)){
    const checks=await pg.evaluate(()=>window.turnChecks);
    assert(checks.length>0,'Ein Gast hat keinen Zug ausgeführt.');
    for(const step of checks){
      assert.equal(step.offers,0,JSON.stringify(step));
      assert.equal(step.busy,'true',JSON.stringify(step));
      assert.ok(step.status.startsWith(step.label),JSON.stringify(step));
    }
    guestActions.push(checks.length);
  }
  await Promise.all(table.map(pg=>pg.waitForSelector('#fields:not([aria-busy="true"])')));
  await host.click('#leave');await button(host,'confirm');
  await Promise.all(table.map(pg=>pg.waitForSelector('#homeView')));
  assert.deepEqual(errors,[]);
  if(!external&&!pages)assert.deepEqual(attempts,[]);
  console.log(JSON.stringify({slug,sha256,guestActions,engine:engine.name(),version:browser.version(),seats,source:pages?'Pages':'file',connection:relay?'Relay':external?'WebRTC':'WebRTC / local signaling',errors}));
}
(async()=>{
  const browser=await engine.launch(engine===chromium&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  try{
    if(flags.has('--mixed'))guestBrowser=engine===chromium?await webkit.launch():
      await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
    await run(browser);
  }finally{await guestBrowser?.close();await browser.close()}
})().catch(err=>{
  // Do not write live room codes to logs.
  console.error(String(err.message).replace(/(?:OR|DD|NM|SC)-[a-z0-9-]+/ig,'[Raum]'));
  process.exitCode=1;
});
