'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const sandbox = {console,Date,Math,Intl,Set,Map,JSON,Number,String,Object,Array,Boolean,RegExp,Error,confirm:()=>true,window:{}};
vm.createContext(sandbox);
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
 assert.match(extension.shopPage(),/world-shop/);
 assert.match(extension.gardenPage(),/world-garden/);
 assert.match(extension.collectionPage(),/world-collection/);
 assert.match(extension.inventoryPage(),/world-inventory/);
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
