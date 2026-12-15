'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');

function makeHarness(initial,store){
 const nodes={},collections={};
 const document={
  querySelector(selector){return nodes[selector]||null},
  querySelectorAll(selector){
   if(collections[selector])return collections[selector];
   if(selector==='[data-arena-answer]')collections[selector]=[0,1].map(index=>({dataset:{arenaAnswer:String(index)},onclick:null}));
   else if(selector==='[data-arena-exit]')collections[selector]=[{dataset:{},onclick:null}];
   else if(selector==='[data-arena-surge]')collections[selector]=[{dataset:{arenaSurge:'double-progress'},onclick:null}];
   else collections[selector]=[];
   return collections[selector];
  }
 };
 const sandbox={console,Date,Math,Intl,Set,Map,JSON,Number,String,Object,Array,Boolean,RegExp,Error,confirm:()=>true,document,window:{}};
 vm.createContext(sandbox);
 for(const file of ['economy-manager.js','gamification-data.js','arena-combat.js','arena-question-pool.js','equipment-system.js','gamification.js']){
  vm.runInContext(fs.readFileSync(path.join(root,'app',file),'utf8'),sandbox,{filename:file});
 }
 const data=initial;
 let failNext=false;
 const extension=sandbox.window.ReMindGamification.create({
  data,
  save(){if(failNext){failNext=false;return false}store.value=JSON.parse(JSON.stringify(data));return true},
  notify(){},
  esc(value){return String(value??'').replace(/[&<>"']/g,'')},
  shuffle(values){return values.slice()},
  now(){return Date.now()},
  normalizeAnswer(value){return String(value??'').trim().toLocaleLowerCase('vi')},
  dayStart(){const d=new Date();d.setHours(0,0,0,0);return d.getTime()},
  navigate(){},
  render(){}
 });
 function bind(selector){nodes[selector]={dataset:{},onclick:null};extension.bindPage('challenge');return nodes[selector]}
 return {data,extension,sandbox,store,bind,fail(){failNext=true}};
}
function seed(){
 return {
  decks:[],cards:[],logs:[],xp:0,coins:0,inventory:{},activeBoost:{},
  dailyMissions:{},seedInventory:{},treeCollection:{},treeGarden:[],
  seedShop:{totalUniqueQuestions:0,lastRefreshCount:0,offers:[],seenQuestionKeys:[]},
  challengeHistory:[],challengePrefs:{loadout:{}},challengeState:{id:'legacy-challenge-fixture',mode:'normal',status:'completed',questionIds:['legacy-q'],index:42,points:37,rewardGranted:true,xp:300,coins:30},equipment:{equipped:{},revision:0},
  equipmentCatalog:[],equipmentInventory:{},
  arenaQuestionPool:Array.from({length:30},(_,i)=>({id:'q-'+i,question:'Question '+i,choices:['A','B'],answer:'A'}))
 };
}
function clickAnswer(harness){
 harness.extension.bindPage('challenge');
 const buttons=harness.sandbox.document.querySelectorAll('[data-arena-answer]');
 buttons[0].onclick();
}

test('Arena persists an active fight, reopens paused, resumes, clears a Boss wave and enters the next Endless wave',()=>{
 const store={value:null};
 const first=makeHarness(seed(),store);
 first.extension.onStartup();
 const legacyChallenge=JSON.stringify(first.data.challengeState);
 first.bind('[data-arena-start]').onclick();
 assert.equal(first.data.arenaState.status,'running');
 clickAnswer(first);
 assert.equal(first.data.arenaState.combat.questionIndex,1);
 assert.equal(first.data.xp,5);
 assert.equal(first.data.coins,1);

 first.extension.bindPage('challenge');
 first.sandbox.document.querySelectorAll('[data-arena-exit]')[0].onclick();
 assert.equal(first.data.arenaState.status,'paused');

 const reopened=makeHarness(JSON.parse(JSON.stringify(store.value)),store);
 reopened.extension.onStartup();
 assert.match(reopened.extension.challengePage(),/TRẬN ĐẤU ĐANG TẠM DỪNG/);
 reopened.bind('[data-arena-resume]').onclick();
 assert.equal(reopened.data.arenaState.status,'running');
 assert.match(reopened.extension.challengePage(),/ĐẤU TRƯỜNG LINH HỎA/);

 for(let i=0;i<6;i++)clickAnswer(reopened);
 assert.equal(reopened.data.arenaState.status,'wave-cleared');
 assert.equal(reopened.data.arenaState.combat.defeated.length,5);
 assert.equal(reopened.data.arenaState.combat.pendingRewards.length,5);
 assert.equal(reopened.data.xp,75);
 assert.equal(reopened.data.coins,15);
 assert.equal(reopened.data.arenaState.usedQuestionIds.length,7);

 reopened.extension.bindPage('challenge');
 reopened.sandbox.document.querySelectorAll('[data-arena-exit]')[0].onclick();
 assert.equal(reopened.data.arenaState.status,'paused');
 assert.equal(reopened.data.arenaState.resumeStatus,'wave-cleared');
 const afterResultReopen=makeHarness(JSON.parse(JSON.stringify(store.value)),store);
 afterResultReopen.extension.onStartup();
 assert.match(afterResultReopen.extension.challengePage(),/TRẬN ĐẤU ĐANG TẠM DỪNG/);
 afterResultReopen.bind('[data-arena-resume]').onclick();
 assert.equal(afterResultReopen.data.arenaState.status,'wave-cleared');
 assert.match(afterResultReopen.extension.challengePage(),/ĐỢT QUÁI ĐÃ BỊ ĐÁNH BẠI/);

 const previouslyUsed=new Set(afterResultReopen.data.arenaState.usedQuestionIds);
 afterResultReopen.bind('[data-arena-next]').onclick();
 assert.equal(afterResultReopen.data.arenaState.status,'running');
 assert.equal(afterResultReopen.data.arenaState.combat.wave,2);
 assert.ok(afterResultReopen.data.arenaState.questionIds.every(id=>!previouslyUsed.has(id)),'a later wave must not reuse any previously answered question');
 for(let i=0;i<8;i++)clickAnswer(afterResultReopen);
 assert.equal(afterResultReopen.data.arenaState.status,'wave-cleared');
 assert.equal(afterResultReopen.data.arenaState.combat.wave,2);
 afterResultReopen.bind('[data-arena-next]').onclick();
 assert.equal(afterResultReopen.data.arenaState.status,'running');
 assert.equal(afterResultReopen.data.arenaState.combat.wave,3);
 assert.equal(afterResultReopen.data.arenaState.combat.questionIndex,0);
 assert.equal(new Set(afterResultReopen.data.arenaState.questionIds).size,afterResultReopen.data.arenaState.questionIds.length);
 assert.equal(JSON.stringify(afterResultReopen.data.challengeState),legacyChallenge,'Endless Arena must not mutate the legacy Challenge save');
});

test('Arena rolls back HP, question cursor, rewards and garden progress when a turn cannot be saved',()=>{
 const store={value:null};
 const h=makeHarness(seed(),store);
 h.extension.onStartup();
 h.bind('[data-arena-start]').onclick();
 const before=JSON.stringify(h.data.arenaState);
 h.fail();
 clickAnswer(h);
 assert.equal(JSON.stringify(h.data.arenaState),before);
 assert.equal(h.data.xp,0);
 assert.equal(h.data.coins,0);
 assert.equal(h.data.seedShop.totalUniqueQuestions,0);
 assert.equal(h.data.arenaState.combat.pendingRewards.length,0);
});


test('Arena restores spent Tempo and surge state when the surge transaction cannot be saved',()=>{
 const store={value:null};
 const h=makeHarness(seed(),store);
 h.extension.onStartup();
 h.bind('[data-arena-start]').onclick();
 h.data.arenaState.combat.tempo=2;
 const before=JSON.stringify(h.data.arenaState);
 h.fail();
 h.extension.bindPage('challenge');
 h.sandbox.document.querySelectorAll('[data-arena-surge]')[0].onclick();
 assert.equal(JSON.stringify(h.data.arenaState),before);
 assert.equal(h.data.arenaState.combat.tempo,2);
 assert.equal(h.data.arenaState.surgeBonus,false);
});
