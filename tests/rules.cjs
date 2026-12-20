// Run the actual inline game rules with node --test tests/rules.cjs.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const test=require('node:test');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
const lib=html.match(/<script id="chess-lib">([\s\S]*?)<\/script>/)?.[1]||'';
const core=html.match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const R=Function(lib+'\n'+core+'\nreturn Rules;')();

function forbidden(s,i,action){
  const copy=structuredClone(s);
  assert.equal(R.act(s,i,action),false);
  assert.deepEqual(s,copy);
}
test('Unbekannte Anforderung lässt den Spielstand unverändert',()=>{
  forbidden(R.init(2),0,{type:'unknown'});
});

const die=(s,n)=>R.act(s,s.turn,{type:'roll'},()=>n);
const fly=(s,id)=>R.act(s,s.turn,{type:'fly',id});
test('Plätze, Start und Bonuswurf werden im Host festgelegt',()=>{
  assert.throws(()=>R.init(5));assert.throws(()=>R.init(1));
  assert.equal(R.sector(1,2),2);
  const s=R.init(4);
  forbidden(s,1,{type:'roll'});forbidden(s,0,{type:'fly',id:0});
  assert(R.act(s,0,{type:'roll',value:1},()=>6));assert.equal(s.roll,6);
  forbidden(s,0,{type:'roll'});
  assert(fly(s,1));assert.equal(s.craft[0][1],5);
  assert.equal(s.turn,0);assert(die(s,3));
  assert.deepEqual(R.options(s).map(m=>m.id),[1]);
  assert(fly(s,1));assert.equal(s.turn,1);
  assert(die(s,4));assert.equal(R.options(s).length,3);
});
test('Einholen versetzt ausschließlich die getroffene Rakete',()=>{
  const s=R.init(4);
  s.craft[0][0]=7;s.craft[1][2]=1;
  assert(die(s,2));assert(fly(s,0));
  assert.equal(s.craft[1][2],-1);assert.deepEqual(s.last.victim,[1,2]);
});
test('Sterne und eigene Raketen blockieren eine Landung',()=>{
  const s=R.init(4);
  s.craft[0][0]=10;s.craft[1][1]=4;
  assert(die(s,2));assert.equal(s.turn,1);assert.equal(s.last.pass,true);
  assert.equal(s.craft[1][1],4);
  s.craft[1]=[7,9,-1];assert(die(s,2));assert.equal(fly(s,0),false);
  assert(fly(s,1));assert.equal(s.craft[1][1],11);
});
test('Punktlandung, Ziel überschritten und Sieg',()=>{
  const s=R.init(3);
  s.craft[0]=[34,33,30];
  assert(die(s,5));assert.equal(s.turn,1);
  s.turn=0;
  assert(die(s,2));assert.deepEqual(R.options(s).map(m=>m.id),[2]);
  assert(fly(s,2));assert.equal(s.end.winner,0);
  forbidden(s,0,{type:'roll'});
});
test('Je zehn vollständige Partien zu zweit, dritt und viert',()=>{
  for(const n of [2,3,4])for(let i=0;i<10;i++){
    const s=R.init(n);
    for(let k=0;k<2000&&!s.end;k++)assert(R.act(s,s.turn,R.cpu(s)));
    assert(s.end&&s.craft[s.end.winner].every(p=>p>=32));
  }
});
