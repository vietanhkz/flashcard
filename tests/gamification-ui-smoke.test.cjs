'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const sandbox = {console,Date,Math,Intl,Set,Map,JSON,Number,String,Object,Array,Boolean,RegExp,Error,confirm:()=>true,window:{}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'app/economy-manager.js'),'utf8'),sandbox,{filename:'economy-manager.js'});
vm.runInContext(fs.readFileSync(path.join(root,'app/gamification-data.js'),'utf8'),sandbox,{filename:'gamification-data.js'});
vm.runInContext(fs.readFileSync(path.join(root,'app/gamification.js'),'utf8'),sandbox,{filename:'gamification.js'});
const data={decks:[],cards:[],logs:[],xp:0,coins:0,inventory:{},activeBoost:{},dailyMissions:{},seedInventory:{},treeCollection:{},treeGarden:[],seedShop:{},challengeHistory:[],challengePrefs:{},theme:'light'};
const extension=sandbox.window.ReMindGamification.create({
 data,save(){},notify(){},esc(value){return String(value??'').replace(/[&<>"']/g,'');},
 shuffle(values){return values.slice();},now(){return Date.now();},
 normalizeAnswer(value){return String(value||'').toLowerCase();},
 dayStart(){const d=new Date();d.setHours(0,0,0,0);return d.getTime();},
 navigate(){},render(){}
});
test('Gamification startup and first-page markup smoke test',()=>{
 assert.doesNotThrow(()=>extension.onStartup());
 assert.doesNotThrow(()=>extension.knowledgeTreeMarkup());
 assert.doesNotThrow(()=>extension.dailyMissionsMarkup());
 assert.doesNotThrow(()=>extension.shopPage());
 assert.doesNotThrow(()=>extension.gardenPage());
 assert.doesNotThrow(()=>extension.collectionPage());
 assert.doesNotThrow(()=>extension.inventoryPage());
 assert.match(extension.knowledgeTreeMarkup(),/Cây Tri Thức/);
 assert.match(extension.dailyMissionsMarkup(),/Nhiệm vụ hôm nay/);
 assert.match(extension.shopPage(),/Tỷ lệ hiệu ứng khi gieo hạt/);
 assert.match(extension.shopPage(),/shop-vuon-lua/);
 assert.match(extension.gardenPage(),/world-garden/);
 assert.match(extension.collectionPage(),/world-collection/);
 assert.match(extension.inventoryPage(),/world-inventory/);
 assert.match(extension.collectionPage(),/428 trạng thái phát triển/);
});
test('all 15 Special trees render five distinct evolutionary stages',()=>{
 const special=sandbox.window.ReMindExpansionData.trees.filter(tree=>tree.rarity==='Đặc biệt');
 assert.equal(special.length,15);
 let rendered=0;
 for(const tree of special){
  assert.equal(tree.stages,5,tree.name+' must retain five stages');
  for(let stage=1;stage<=5;stage++){
   data.activeTree={speciesId:tree.id,stage,exp:0,plantedAt:Date.now(),effectId:'normal',completionRewardClaimed:false};
   const markup=extension.knowledgeTreeMarkup();
   assert.ok(markup.includes('special-tree-'+Number(tree.id.split('-')[1])+' stage-'+stage),tree.name+' stage '+stage+' should use its dedicated artwork');
   rendered++;
  }
 }
 assert.equal(rendered,75);
});
test('tree rarity tiers use the new 3/5/7/9/11 stage progression',()=>{
 const trees=sandbox.window.ReMindExpansionData.trees;
 const expected={'Thường':{count:20,stages:3},'Đặc biệt':{count:15,stages:5},'Hiếm':{count:17,stages:7},'Sử thi':{count:12,stages:9},'Huyền thoại':{count:6,stages:11}};
 for(const [rarity,rule] of Object.entries(expected)){
  const group=trees.filter(tree=>tree.rarity===rarity);
  assert.equal(group.length,rule.count,rarity+' species count');
  assert.ok(group.every(tree=>tree.stages===rule.stages),rarity+' stage count');
 }
 assert.equal(trees.reduce((sum,tree)=>sum+tree.stages,0),428);
});
test('startup migrates old tree stages proportionally and remains idempotent',()=>{
 const rare=sandbox.window.ReMindExpansionData.trees.find(tree=>tree.rarity==='Hiếm');
 delete data.treeStageSchema;
 data.activeTree={speciesId:rare.id,exp:175,stage:8,plantedAt:Date.now(),effectId:'normal',effectMultiplier:1,completionRewardClaimed:false};
 data.treeCollection[rare.id]={discoveredAt:123,unlockedStages:[1,2,3,4,5,6]};
 data.treeGarden=[{speciesId:rare.id,stage:8,exp:175,seedPrice:rare.seedPrice,effectId:'normal',effectMultiplier:1,status:'harvested'}];
 extension.onStartup();
 assert.equal(data.treeStageSchema,2);
 assert.equal(data.activeTree.exp,175);
 assert.equal(data.activeTree.stage,4);
 assert.equal(data.activeTree.completionRewardClaimed,false);
 assert.deepEqual(Array.from(data.treeCollection[rare.id].unlockedStages),[1,2,3,4]);
 assert.equal(data.treeGarden[0].stage,4);
 assert.equal(data.treeGarden[0].completionRewardClaimed,false);
 extension.onStartup();
 assert.deepEqual(Array.from(data.treeCollection[rare.id].unlockedStages),[1,2,3,4]);
 assert.equal(data.activeTree.stage,4);
});
test('all 20 Common trees render three dedicated stage illustrations',()=>{
 const common=sandbox.window.ReMindExpansionData.trees.filter(tree=>tree.rarity==='Thường');
 assert.equal(common.length,20);
 let rendered=0;
 for(const tree of common){
  assert.equal(tree.stages,3,tree.name+' must retain three stages');
  for(let stage=1;stage<=3;stage++){
   data.activeTree={speciesId:tree.id,stage,exp:0,plantedAt:Date.now(),effectId:'normal',effectMultiplier:1,completionRewardClaimed:false};
   const markup=extension.knowledgeTreeMarkup();
   const id=Number(tree.id.split('-')[1]);
   assert.ok(markup.includes('common-tree-'+id+' stage-'+stage),tree.name+' stage '+stage+' should use its dedicated artwork');
   rendered++;
  }
 }
 assert.equal(rendered,60);
});
test('all six Legendary trees render eleven species-specific scenic stages',()=>{
 const legendary=sandbox.window.ReMindExpansionData.trees.filter(tree=>tree.rarity==='Huyền thoại');
 assert.equal(legendary.length,6);
 let rendered=0;
 for(const tree of legendary){
  assert.equal(tree.stages,11,tree.name+' must retain eleven stages');
  for(let stage=1;stage<=11;stage++){
   data.activeTree={speciesId:tree.id,stage,exp:Math.round((stage-1)*tree.expTotal/10),plantedAt:Date.now(),effectId:'normal',effectMultiplier:1,completionRewardClaimed:false};
   const markup=extension.knowledgeTreeMarkup();
   const id=Number(tree.id.split('-')[1]);
   assert.ok(markup.includes('legendary-tree-'+id+' stage-'+stage),tree.name+' stage '+stage+' should use its scenic artwork');
   assert.ok(markup.includes('viewBox="0 0 320 230"'),tree.name+' stage '+stage+' should use the scenic canvas');
   rendered++;
  }
 }
 assert.equal(rendered,66);
});
test('tree collection applies increasingly premium frames by rarity',()=>{
 const markup=extension.collectionPage();
 for(const tier of ['common','special','rare','epic','legendary']){
  assert.ok(markup.includes('rarity-frame-'+tier),'missing '+tier+' rarity frame in collection cards');
 }
});
test('all Rare trees render seven species-themed growth stages',()=>{
 const rare=sandbox.window.ReMindExpansionData.trees.filter(tree=>tree.rarity==='Hiếm');
 assert.equal(rare.length,17);
 let rendered=0;
 for(const tree of rare){
  assert.equal(tree.stages,7,tree.name+' must retain seven stages');
  for(let stage=1;stage<=7;stage++){
   data.activeTree={speciesId:tree.id,stage,exp:Math.round((stage-1)*tree.expTotal/6),plantedAt:Date.now(),effectId:'normal',effectMultiplier:1,completionRewardClaimed:false};
   const markup=extension.knowledgeTreeMarkup();
   const id=Number(tree.id.split('-')[1]);
   assert.ok(markup.includes('tier-tree-rare tier-tree-'+id+' stage-'+stage),tree.name+' stage '+stage+' should use its dedicated rare artwork');
   rendered++;
  }
 }
 assert.equal(rendered,119);
});
test('all Epic trees render nine ornate growth stages',()=>{
 const epic=sandbox.window.ReMindExpansionData.trees.filter(tree=>tree.rarity==='Sử thi');
 assert.equal(epic.length,12);
 let rendered=0;
 for(const tree of epic){
  assert.equal(tree.stages,9,tree.name+' must retain nine stages');
  for(let stage=1;stage<=9;stage++){
   data.activeTree={speciesId:tree.id,stage,exp:Math.round((stage-1)*tree.expTotal/8),plantedAt:Date.now(),effectId:'normal',effectMultiplier:1,completionRewardClaimed:false};
   const markup=extension.knowledgeTreeMarkup();
   const id=Number(tree.id.split('-')[1]);
   assert.ok(markup.includes('tier-tree-epic tier-tree-'+id+' stage-'+stage),tree.name+' stage '+stage+' should use its dedicated epic artwork');
   rendered++;
  }
 }
 assert.equal(rendered,108);
});
test('Rare and Epic collection cards keep their rarity-specific frames',()=>{
 const markup=extension.collectionPage();
 assert.ok(markup.includes('rarity-frame-rare'));
 assert.ok(markup.includes('rarity-frame-epic'));
});
test('Fire Spirit relics render in the Store and Inventory and apply distinct effects',()=>{
 data.fireSpirit={coins:200,inventory:{fireCharm:0,phoenixFeather:0,reviveHeart:0},pet:{name:'Đốm lửa',species:'Mèo lửa'},memorials:[{name:'Đốm lửa',species:'Mèo lửa',streak:4}],streak:0,bestStreak:4,dailyProgress:{date:'',questions:0,seconds:0}};
 const store=extension.shopPage();
 for(const asset of ['fire-charm.svg','phoenix-feather.svg','fire-heart.svg'])assert.ok(store.includes(asset),'missing '+asset);
 for(const name of ['Hỏa phù bảo vệ','Lông phượng hoàng','Trái tim lửa'])assert.ok(store.includes(name),'missing '+name);
 assert.match(store,/Flame Coin/);
 extension.buySpiritRelic('fireCharm');
 assert.equal(data.fireSpirit.coins,180);
 assert.equal(data.fireSpirit.inventory.fireCharm,1);
 extension.useSpiritRelic('fireCharm');
 assert.equal(data.fireSpirit.inventory.fireCharm,0);
 assert.equal(data.fireSpirit.protectedNext,true);
 extension.buySpiritRelic('phoenixFeather');
 extension.useSpiritRelic('phoenixFeather');
 assert.equal(data.fireSpirit.xpBoostNext,true);
 extension.buySpiritRelic('reviveHeart');
 assert.equal(data.fireSpirit.inventory.reviveHeart,1);
 extension.useSpiritRelic('reviveHeart');
 assert.equal(data.fireSpirit.memorials.length,1,'revival keeps the memorial as history');
 assert.equal(data.fireSpirit.memorials[0].status,'revived');
 assert.ok(data.fireSpirit.memorials[0].revivedAt);
 assert.equal(data.fireSpirit.streak,0);
 assert.equal(data.fireSpirit.inventory.reviveHeart,0);
 extension.buySpiritRelic('fireCharm');
 const inventory=extension.inventoryPage();
 assert.ok(inventory.includes('fire-charm.svg'));
 assert.ok(inventory.includes('data-use-spirit-item="fireCharm"'));
});
test('Daily mission rewards stay locked until persisted activity reaches the exact target',()=>{
 data.xp=0;data.coins=0;data.profile={xp:0,level:1};data.activeTree=null;data.logs=[];data.cards=[];
 data.dailyMissions={date:'',ids:[],claimed:[],manualDone:[]};
 const markup=extension.dailyMissionsMarkup();
 const missions=sandbox.window.ReMindExpansionData.missions;
 const questionId=data.dailyMissions.ids.find(id=>missions.find(m=>m.id===id)?.kind==='questions');
 assert.ok(questionId,'daily rotation should include at least one measurable study mission');
 const mission=missions.find(item=>item.id===questionId);
 assert.match(markup,/Còn [0-9]+ lượt ôn tập để mở khóa thưởng/);
 assert.doesNotMatch(markup,/data-mission-manual/);
 extension.claimMission(questionId);
 assert.equal(data.xp,0,'must not award XP before target');
 assert.equal(data.coins,0,'must not award coins before target');
 assert.equal(data.dailyMissions.claimed.includes(questionId),false);
 const start=new Date();start.setHours(0,0,0,0);
 data.logs=Array.from({length:mission.target-1},(_,index)=>({id:'early-'+index,cardId:'card-'+index,reviewedAt:Date.now(),durationMs:250,correct:true}));
 assert.equal(extension.missionProgress(mission),mission.target-1);
 extension.claimMission(questionId);
 assert.equal(data.dailyMissions.claimed.includes(questionId),false,'one short must remain locked');
 data.logs.push({id:'last',cardId:'last-card',reviewedAt:Date.now(),durationMs:250,correct:true});
 assert.equal(extension.missionReady(mission),true);
 extension.claimMission(questionId);
 assert.equal(data.dailyMissions.claimed.includes(questionId),true);
 assert.equal(data.xp,mission.xp);
 assert.equal(data.coins,mission.coins);
 extension.claimMission(questionId);
 assert.equal(data.xp,mission.xp,'duplicate claim must not pay twice');
 assert.equal(data.coins,mission.coins,'duplicate claim must not pay twice');
});

test('knowledge tree exposes growth states and reduced-motion-safe animation rules',()=>{data.activeTree={speciesId:'tree-01',stage:1,exp:0,plantedAt:Date.now(),effectId:'normal',effectMultiplier:1,completionRewardClaimed:false};const markup=extension.knowledgeTreeMarkup();assert.match(markup,/data-growth="seedling"/);data.activeTree.stage=2;assert.match(extension.knowledgeTreeMarkup(),/data-growth="growing"/);data.activeTree.stage=3;assert.match(extension.knowledgeTreeMarkup(),/data-growth="mature"/);const css=fs.readFileSync(path.join(root,'app/styles.css'),'utf8');assert.match(css,/@keyframes treeSprout/);assert.match(css,/@keyframes treeSway/);assert.match(css,/@keyframes treeBloom/);assert.match(css,/@media\(prefers-reduced-motion:reduce\)/)});

test('Arena Boss and player Spirit use versioned local artwork assets', () => {
 const game=fs.readFileSync(path.join(root,'app/gamification.js'),'utf8');
 const index=fs.readFileSync(path.join(root,'app/index.html'),'utf8');
 const css=fs.readFileSync(path.join(root,'app/styles.css'),'utf8');
 assert.ok(game.includes("resolve('arena.boss.dragon')"));
 assert.ok(game.includes("resolve('arena.hero')"));
 assert.ok(game.includes("resolve('item.'+item.id)"));
 assert.ok(game.includes("preload(['arena.background','arena.hero','arena.boss.dragon'])"));
 assert.ok(game.includes("arena-beast-halo-"));
 assert.ok(game.includes("kind==='slime'"));
 assert.ok(game.includes("kind==='wolf'"));
 assert.ok(game.includes("kind==='guardian'"));
 assert.ok(game.includes("knight:{main:'#b45309'"));

 assert.ok(index.indexOf('./asset-manager.js')<index.indexOf('./gamification.js'));
 assert.ok(css.includes('arena-monster img.arena-character-image'));
 assert.ok(css.includes('arena-spirit-orb img.arena-character-image'));
 assert.ok(css.includes('@keyframes arena-impact-flash'));
 assert.ok(css.includes('.arena-enemy-art.boss::before'));
 assert.ok(css.includes('.arena-battlefield.is-hit::after'));
 assert.ok(css.includes('.arena-battle-glow,.arena-battlefield::after,.arena-enemy-art.boss::before{animation:none!important}'));
});
