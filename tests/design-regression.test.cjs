'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const renderer=fs.readFileSync(path.join(root,'app/renderer.js'),'utf8');
const gamification=fs.readFileSync(path.join(root,'app/gamification.js'),'utf8');
const html=fs.readFileSync(path.join(root,'app/index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'app/styles.css'),'utf8');

test('Store keeps existing buying flow while grouping seed, Challenge and study offers',()=>{
 assert.match(gamification,/function shopPage\(\)/);
 assert.match(gamification,/data-buy=/);
 assert.match(gamification,/data\.seedShop\.offers\.map\(tree\)/);
 assert.match(gamification,/data-shop-tab=/);
 assert.match(gamification,/\[\[\x27seeds\x27,\x27Hạt giống\x27/);
 assert.match(gamification,/\[\x27arena\x27,\x27REMIND ARENA\x27/);
 assert.match(gamification,/\[\x27study\x27,\x27STUDY BOOSTS\x27/);
 assert.match(gamification,/data-shop-panel="seeds"/);
 assert.match(gamification,/data-shop-panel="arena"/);
 assert.match(gamification,/data-shop-panel="study"/);
 assert.match(gamification,/shop-owned-count/);
});

test('Inventory keeps seed planting and shows Challenge/study item usage groups',()=>{
 assert.match(gamification,/data-plant-seed=/);
 assert.match(gamification,/inventory-category-seeds/);
 assert.match(gamification,/inventory-category-challenge/);
 assert.match(gamification,/inventory-category-study/);
 assert.match(gamification,/Trang bị khi chọn lượt Challenge Mode/);
 assert.match(gamification,/Tự kích hoạt trong phiên ôn tập/);
});

test('Core navigation uses SVG icons for Overview through Challenge Mode',()=>{
 for(const page of ['overview','study','cards','ai','stats','challenge']){
  assert.match(html,new RegExp('data-page="'+page+'"'));
 }
 const nav=html.slice(html.indexOf('<nav id="nav">'),html.indexOf('</nav>',html.indexOf('<nav id="nav">')));
 assert.equal((nav.match(/<svg /g)||[]).length,6);
});

test('Statistics has a live polygon selector from triangle to hexagon and real learning metrics',()=>{
 assert.match(renderer,/function radarChart\(\)/);
 assert.match(renderer,/data-radar-sides=/);
 assert.match(renderer,/new Set\(recent\.map\(l=>new Date\(l\.reviewedAt\)\.toDateString\(\)\)\)/);
 assert.match(renderer,/srsEngine==='FSRS-7'/);
 assert.match(renderer,/radarSides=next;render\(\)/);
 assert.match(renderer,/radarChart\(\)\+/);
 assert.match(renderer,/\[3,4,5,6\]/);
 assert.match(renderer,/3:'Tam giác',4:'Tứ giác',5:'Ngũ giác',6:'Lục giác'/);
});

test('New pages and radar chart have responsive layouts and visual states',()=>{
 for(const selector of ['.shop-command-bar','.shop-item.shop-offer','.inventory-overview','.inventory-grid','.radar-layout','.radar-side-btn.active']){
  assert.ok(css.includes(selector),'Missing CSS: '+selector);
 }
});


test('Flashcard library displays structured true-false details and supports question type filters',()=>{
 assert.match(renderer,/function cardQuestionDetailsMarkup\(card\)/);
 assert.match(renderer,/Mệnh đề:/);
 assert.match(renderer,/Đúng \/ Sai từng ý/);
 assert.match(renderer,/id="card-type-filter"/);
 assert.match(renderer,/filterCards\(data\.cards,\{deckId:selectedDeck,type:selectedCardType,query:search\}\)/);
});

test('Cards are saved atomically to a validated custom deck and the list follows that deck',()=>{
 assert.match(renderer,/function persistCardsToDeck\(cards,deckId\)/);
 assert.match(renderer,/const deck=data\.decks\.find\(item=>item\.id===deckId\)/);
 assert.match(renderer,/selectedDeck=deck\.id;selectedCardType='all'/);
 assert.match(renderer,/Đã lưu flashcard vào /);
 assert.match(renderer,/const defaultDeckId=preferredDeckId\(\)/);
});

test('The released Store page uses the Fantasy Vườn Lửa implementation',()=>{
 assert.match(gamification,/shop-vuon-lua/);
 assert.match(gamification,/\['spirit','Linh thú','🔥'\]/);
 assert.match(gamification,/data-shop-panel="spirit"/);
 assert.match(gamification,/FANTASY REALM \/ VƯỜN LỬA/);
});
