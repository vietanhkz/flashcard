(() => {
'use strict';
const MODES={normal:{name:'Thường',count:100,minutes:30,xp:300,coins:30},hard:{name:'Khó',count:150,minutes:30,xp:500,coins:100},impossible:{name:'Bất khả thi',count:200,minutes:0,xp:2000,coins:500}};
const ITEMS=[{id:'heart',name:'Trái tim',desc:'+5 tim',icon:'heart'},{id:'help',name:'Trợ giúp',desc:'Loại bỏ 1 đáp án sai',icon:'help'},{id:'skip',name:'Skip',desc:'Bỏ qua câu hỏi',icon:'skip'},{id:'time30',name:'+30 giây',desc:'Thêm 30 giây',icon:'time30'},{id:'time60',name:'+1 phút',desc:'Thêm 1 phút',icon:'time60'},{id:'time300',name:'+5 phút',desc:'Thêm 5 phút',icon:'time300'}];
function create(ctx){
const {data,save,notify,esc,shuffle,now,normalizeAnswer,dayStart,navigate,render}=ctx;let timer=null,filter='Tất cả',selectedTree=null,activeStoreTab='seeds';
const trees=()=>window.ReMindExpansionData?.trees||[],missions=()=>window.ReMindExpansionData?.missions||[],tree=id=>trees().find(x=>x.id===id),mission=id=>missions().find(x=>x.id===Number(id));
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},dateText=t=>t?new Date(t).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}):'—';
const basePrices={doubleGold:60,xp15:80,xp3:150,streakShield:100,heart:150,help:80,skip:60,time30:40,time60:70,time300:250};
const SPIRIT_RELICS=[
 {id:'fireCharm',name:'Hỏa phù bảo vệ',price:20,asset:'fire-charm.svg',desc:'Bảo vệ chuỗi học khỏi một ngày lỡ nhịp. Tự tiêu thụ khi bạn quay lại hoàn thành mục tiêu.'},
 {id:'phoenixFeather',name:'Lông phượng hoàng',price:50,asset:'phoenix-feather.svg',desc:'Nhân đôi XP Fire Spirit ở lần hoàn thành mục tiêu hằng ngày tiếp theo.'},
 {id:'reviveHeart',name:'Trái tim lửa',price:80,asset:'fire-heart.svg',desc:'Hồi sinh linh vật từ bia tưởng niệm và bắt đầu lại chuỗi học từ đầu.'}
];
const economy=window.ReMindEconomy;
if(!economy)throw new Error('Economy Manager chưa được nạp.');
const factor=()=>economy.priceMultiplier(data.coins),basePrice=id=>String(id).startsWith('seed:')?(tree(String(id).slice(5))?.seedPrice||999999):(basePrices[id]||999999),price=id=>economy.calculatePrice(basePrice(id),data.coins);

const TREE_EFFECTS=[
 {id:'rainbow',name:'Rainbow',icon:'🌈',chance:0.1,multiplier:1,saleMultiplier:100,color:'rainbow',detail:'×100 giá bán'},
 {id:'silver',name:'Bạc',icon:'🥈',chance:5,multiplier:1.5,saleMultiplier:1,color:'silver',detail:'×1,5 giá trị'},
 {id:'gold',name:'Vàng',icon:'🥇',chance:4,multiplier:2,saleMultiplier:1,color:'gold',detail:'×2 giá trị'},
 {id:'diamond',name:'Kim cương',icon:'💎',chance:3,multiplier:5,saleMultiplier:1,color:'diamond',detail:'×5 giá trị'},
 {id:'crystal',name:'Pha lê',icon:'🔮',chance:2.5,multiplier:3,saleMultiplier:1,color:'crystal',detail:'×3 giá trị'},
 {id:'emerald',name:'Lục bảo',icon:'💚',chance:2,multiplier:4,saleMultiplier:1,color:'emerald',detail:'×4 giá trị'},
 {id:'quartz',name:'Thạch anh',icon:'🤍',chance:1.5,multiplier:2.5,saleMultiplier:1,color:'quartz',detail:'×2,5 giá trị'},
 {id:'ruby',name:'Ruby',icon:'❤️',chance:1,multiplier:4.5,saleMultiplier:1,color:'ruby',detail:'×4,5 giá trị'},
 {id:'withered',name:'Héo',icon:'🥀',chance:1,multiplier:0.5,saleMultiplier:1,color:'withered',detail:'−50% giá trị và tốc độ EXP'},
 {id:'dead',name:'Chết',icon:'☠️',chance:1,multiplier:0,saleMultiplier:1,color:'dead',detail:'Không phát triển, không bán'},
 {id:'normal',name:'Bình thường',icon:'🌱',chance:78.9,multiplier:1,saleMultiplier:1,color:'normal',detail:'Không thay đổi'}
];
const effectOf=t=>TREE_EFFECTS.find(e=>e.id===t?.effectId)||TREE_EFFECTS[TREE_EFFECTS.length-1];
function rollTreeEffect(){let roll=Math.random()*100;for(const e of TREE_EFFECTS){roll-=e.chance;if(roll<0)return e}return TREE_EFFECTS[TREE_EFFECTS.length-1]}
function effectLabel(t){const e=effectOf(t);return '<span class="tree-effect-tag effect-'+e.color+'">'+e.icon+' '+e.name+'</span>'}
function treeEffectOdds(){return '<section class="tree-odds-panel panel"><div class="section-head"><div><h3>✨ Tỷ lệ hiệu ứng khi gieo hạt</h3><p>Mỗi cây chỉ nhận một hiệu ứng duy nhất. Kết quả được quyết định ngay khi gieo.</p></div><span class="pill">100%</span></div><div class="tree-odds-grid">'+TREE_EFFECTS.map(e=>'<div class="tree-odds-row"><span class="tree-odds-name effect-'+e.color+'">'+e.icon+' '+e.name+'</span><b>'+String(e.chance).replace('.',',')+'%</b><small>'+e.detail+'</small></div>').join('')+'</div><p class="tree-odds-note">Rainbow chỉ nhân giá bán ×100. Các hiệu ứng khoáng vật nhân giá trị cây và thưởng trưởng thành. Héo giảm 50% EXP nhận được; Chết không thể phát triển hoặc bán.</p></section>'}
const record=id=>{if(!data.treeCollection[id])data.treeCollection[id]={discoveredAt:0,unlockedStages:[]};return data.treeCollection[id]};
function discover(id){const r=record(id);if(!r.discoveredAt)r.discoveredAt=now()}
function stageNames(s){if(s.rarity==='Thường')return ['Hạt giống','Mầm non','Cây trưởng thành'];if(s.rarity==='Đặc biệt')return ['Hạt giống','Nảy mầm','Cây non','Cây phát triển','Trưởng thành'];if(s.rarity==='Hiếm')return ['Hạt giống','Nứt vỏ','Ra rễ','Mầm nhú','Chồi non','Tán phát triển','Trưởng thành Hiếm'];if(s.rarity==='Sử thi')return ['Hạt giống quý','Nứt vỏ','Rễ mầm','Mầm nhú','Chồi đầu tiên','Thân non','Tán rộng','Nở hoa / lộ đặc trưng','Trưởng thành Sử thi'];return ['Hạt giống cổ xưa','Nứt vỏ','Rễ ánh sáng','Chồi ma lực','Mầm huyền ảo','Lá đầu tiên','Thân vững','Tán mở rộng','Ánh sáng nội tại','Hiệu ứng đặc trưng','Trưởng thành Huyền thoại']}
const TREE_STAGE_SCHEMA=2,LEGACY_STAGE_COUNTS={'Thường':3,'Đặc biệt':5,'Hiếm':10,'Sử thi':15,'Huyền thoại':20};
function stageFromExp(s,exp){if(!s)return 1;const total=Math.min(s.expTotal,Math.max(0,Number(exp)||0)),step=s.expTotal/(s.stages-1);return Math.min(s.stages,Math.floor(total/step)+1)}
function mapLegacyStage(s,stage){const oldMax=LEGACY_STAGE_COUNTS[s.rarity]||s.stages,oldStage=Math.max(1,Math.min(oldMax,Number(stage)||1));return Math.min(s.stages,Math.round((oldStage-1)*(s.stages-1)/Math.max(1,oldMax-1))+1)}
function unlock(s,n){if(!s)return;const r=record(s.id),set=new Set((r.unlockedStages||[]).map(Number).filter(v=>Number.isInteger(v)&&v>=1&&v<=s.stages));discover(s.id);for(let i=1;i<=Math.min(s.stages,n);i++)set.add(i);r.unlockedStages=[...set].sort((a,b)=>a-b)}
function pageBanner(title,description,theme){
 return '<header class="world-page-head world-'+theme+'"><div><span class="world-page-kicker">REMIND · KNOWLEDGE WORLD</span><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p></div><span class="world-page-symbol">✦</span></header>';
}
function icon(id){
 const files={heart:'heart',help:'help',skip:'skip',time30:'time30',time60:'time60',time300:'time300',gold:'double-gold',potion:'xp-potion',boost:'xp-boost',shield:'streak-shield'};
 const key=files[id];
 if(!key)return '<svg viewBox="0 0 128 128" class="item-svg" aria-hidden="true"><path d="M65 108C17 96 24 46 64 20c40 26 47 76 1 88Z" fill="#45a66c" stroke="#d8ffe5" stroke-width="4"/><path d="M64 105Q62 65 91 39M64 78Q43 56 32 53" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
 const alt=({heart:'Trái tim',help:'Trợ giúp',skip:'Skip',time30:'30 giây',time60:'1 phút',time300:'5 phút',gold:'Nhân đôi xu',potion:'Thuốc XP 1,5x',boost:'Thuốc XP 3x',shield:'Khiên streak'})[id]||'Vật phẩm';
 const assetKey=({'double-gold':'doubleGold','xp-potion':'xpPotion','xp-boost':'xpBoost','streak-shield':'streakShield'})[key]||key;
 const src=window.ReMindAssets?window.ReMindAssets.resolve('item.'+assetKey):'./assets/items/'+key+'.svg';
 return '<img class="item-svg item-image" src="'+src+'" alt="'+alt+'" loading="lazy" decoding="async">';
}
function palette(s){const p={'Thường':['#8bd29d','#32865d','#9d754e'],'Đặc biệt':['#f7c5d9','#9d72b7','#77543d'],'Hiếm':['#8de4d0','#317f8d','#694c77'],'Sử thi':['#ffd68b','#d46aa6','#6650a8'],'Huyền thoại':['#9ee9ff','#f5d68a','#7755c7']}[s.rarity],n=+(s.id.split('-')[1]||1)%3;return[p[n],p[(n+1)%3],p[(n+2)%3]]}
function specialTreeArt(s,level,locked){
 const num=Number(String(s.id).split('-')[1])||21,stage=Math.max(1,Math.min(5,Math.round(Number(level)||1)));
 const species={
 21:{type:'magnolia',leaf:'#397a50',leaf2:'#78ad65',bark:'#75513b',flower:'#fff2d8',flower2:'#fffdf4',center:'#dfb45a',spread:1.02},
 22:{type:'cherry',leaf:'#4c9b5e',leaf2:'#8fca74',bark:'#76503a',flower:'#f7a9ce',flower2:'#ffe0ef',center:'#f1bf65',spread:1.12},
 23:{type:'snowball',leaf:'#438b54',leaf2:'#9acb70',bark:'#77573c',flower:'#f4f9ed',flower2:'#d9ecff',center:'#b8c4a7',spread:1.04},
 24:{type:'pomegranate',leaf:'#3e7f43',leaf2:'#82b34c',bark:'#765039',flower:'#f24f37',flower2:'#ffb33d',center:'#ffdf73',spread:.98},
 25:{type:'lager',leaf:'#4c7b49',leaf2:'#95b86a',bark:'#76513e',flower:'#a958d7',flower2:'#e0a1ef',center:'#ffe18b',spread:1.12},
 26:{type:'poinciana',leaf:'#4d8e4f',leaf2:'#9ec45e',bark:'#765039',flower:'#f05a27',flower2:'#ffad3d',center:'#ffd875',spread:1.3},
 27:{type:'golden',leaf:'#4c8a4b',leaf2:'#a4c864',bark:'#77533b',flower:'#f4c52f',flower2:'#ffe98b',center:'#fff0b1',spread:1.12},
 28:{type:'cassia',leaf:'#467e55',leaf2:'#9ac778',bark:'#72513d',flower:'#a875e6',flower2:'#e1c0ff',center:'#ffe5a0',spread:1.22},
 29:{type:'camellia',leaf:'#367c4a',leaf2:'#8cbd62',bark:'#76503b',flower:'#ed6684',flower2:'#ffd4df',center:'#f8d27b',spread:1.02},
 30:{type:'juniper',leaf:'#286e5c',leaf2:'#5db18a',bark:'#69503b',flower:'#94d7a9',flower2:'#d8f5db',center:'#d6f3c8',spread:.7},
 31:{type:'maple',leaf:'#3e7640',leaf2:'#ef7730',bark:'#76513a',flower:'#ed6c2e',flower2:'#ffc05c',center:'#ffe19b',spread:1.2},
 32:{type:'tulip',leaf:'#3e8654',leaf2:'#8fc56d',bark:'#77533d',flower:'#ee9ac5',flower2:'#fff0fa',center:'#d6a14b',spread:1.08},
 33:{type:'cypress',leaf:'#236b44',leaf2:'#5caa69',bark:'#76513d',flower:'#92d7a0',flower2:'#d4f4cb',center:'#dff2b4',spread:.68},
 34:{type:'willow',leaf:'#76a64d',leaf2:'#c1d66c',bark:'#78583c',flower:'#d9e88c',flower2:'#f5ffc6',center:'#f7eab0',spread:1.15},
 35:{type:'bauhinia',leaf:'#458b53',leaf2:'#a4c978',bark:'#78523b',flower:'#f1a3cb',flower2:'#fff0f7',center:'#f8d06e',spread:1.08}
 };
 const c=species[num]||species[21],type=c.type;
 const flower=(x,y,r,angle)=>'<g transform="translate('+x+' '+y+') rotate('+(angle||0)+')"><ellipse cx="0" cy="'+(-r*.66)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.flower2+'"/><ellipse cx="0" cy="'+(-r*.66)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.flower+'" transform="rotate(72)"/><ellipse cx="0" cy="'+(-r*.66)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.flower2+'" transform="rotate(144)"/><ellipse cx="0" cy="'+(-r*.66)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.flower+'" transform="rotate(216)"/><ellipse cx="0" cy="'+(-r*.66)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.flower2+'" transform="rotate(288)"/><circle r="'+(r*.22)+'" fill="'+c.center+'"/></g>';
 const seed='<g filter="url(#glow'+num+')"><path d="M110 132C77 117 83 82 111 75c27 9 35 43-1 57Z" fill="url(#seed'+num+')" stroke="#f6d99a" stroke-width="3"/><path d="M109 128Q95 98 115 80" stroke="#fff5c9" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="101" cy="93" rx="7" ry="13" transform="rotate(35 101 93)" fill="#fff4c2" opacity=".45"/></g>';
 const sprout='<path d="M110 162Q108 131 111 93" stroke="#7e5736" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M110 123Q81 90 61 104Q72 133 110 126Z" fill="'+c.leaf+'" stroke="#d7ed9c" stroke-width="2"/><path d="M111 111Q137 76 159 89Q152 121 111 116Z" fill="'+c.leaf2+'" stroke="#d7ed9c" stroke-width="2"/><path d="M110 126Q83 113 68 108M111 116Q136 98 153 92" stroke="#e5f5ad" stroke-width="2" fill="none"/>';
 const trunk='<path d="M110 173Q107 140 110 100" stroke="'+c.bark+'" stroke-width="'+(stage===3?7:10)+'" fill="none" stroke-linecap="round"/><path d="M109 139Q85 112 66 92M110 130Q135 105 155 88M110 116Q94 92 91 77M111 112Q126 90 133 73" stroke="'+c.bark+'" stroke-width="'+(stage===3?4:5)+'" fill="none" stroke-linecap="round"/>';
 let canopy='',flowers='',buds='';
 const scale=stage===3 ? .66 : stage===4 ? .88 : 1;
 const cy=stage===3 ? 75 : stage===4 ? 65 : 58;
 if(type==='cypress'||type==='juniper'){
  const w=(type==='cypress'?26:33)*scale,h=(type==='cypress'?104:83)*scale;
  canopy='<path d="M110 '+(cy-h*.55)+'L'+(110-w)+' '+(cy+h*.45)+'H'+(110+w)+'Z" fill="'+c.leaf+'" stroke="'+c.leaf2+'" stroke-width="3"/>';
  for(let i=0;i<5;i++){const yy=cy-h*.34+i*h*.17,ww=w*(.28+i*.16);canopy+='<path d="M110 '+(yy-12)+'L'+(110-ww)+' '+(yy+9)+'H'+(110+ww)+'Z" fill="'+(i%2?c.leaf2:c.leaf)+'" stroke="#c7e79c" stroke-opacity=".35" stroke-width="1.5"/>';}
 }else if(type==='willow'){
  const ww=54*scale,hh=36*scale;
  canopy='<ellipse cx="110" cy="'+(cy-3)+'" rx="'+ww+'" ry="'+hh+'" fill="'+c.leaf+'" opacity=".95"/>';
  for(let i=0;i<13;i++){const x=66+i*7.4,drop=32+(i%4)*11;canopy+='<path d="M'+x+' '+(cy+2)+'Q'+(x-8)+' '+(cy+drop*.45)+' '+(x-4)+' '+(cy+drop)+'" stroke="'+(i%2?c.leaf2:c.leaf)+'" stroke-width="'+(3.5*scale)+'" fill="none" stroke-linecap="round"/><path d="M'+(x-4)+' '+(cy+drop-7)+'q-8 5-5 12q7-1 5-12Z" fill="'+c.leaf2+'"/>';}
 }else if(type==='golden'){
  canopy='<ellipse cx="110" cy="'+(cy-9)+'" rx="'+(48*scale)+'" ry="'+(24*scale)+'" fill="'+c.leaf+'" opacity=".96"/>';
  for(let i=0;i<9;i++){const x=73+i*9,drop=(24+(i%4)*8)*scale;canopy+='<path d="M'+x+' '+cy+'q-2 '+(drop*.65)+' 0 '+drop+'" stroke="'+c.leaf2+'" stroke-width="2" fill="none"/>';for(let j=0;j<4;j++)canopy+='<circle cx="'+(x-4+(j%2)*7)+'" cy="'+(cy+drop*.35+j*4)+'" r="'+(2.8*scale)+'" fill="'+(j%2?c.flower2:c.flower)+'"/>';}
 }else{
  let rx=(type==='poinciana'?60:type==='cassia'?57:49)*scale,ry=(type==='poinciana'?21:34)*scale;
  if(type==='maple')ry=28*scale;
  canopy='<ellipse cx="110" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+c.leaf+'" opacity=".95"/>';
  const clusters=type==='poinciana'?13:type==='cassia'?14:12;
  for(let i=0;i<clusters;i++){const ang=(Math.PI*2*i/clusters)-Math.PI/2,xx=110+Math.cos(ang)*rx*.76,yy=cy+Math.sin(ang)*ry*.67,rr=(stage===3?9:stage===4?12:15)*scale;canopy+='<ellipse cx="'+xx.toFixed(1)+'" cy="'+yy.toFixed(1)+'" rx="'+(rr*1.15)+'" ry="'+(rr*.72)+'" transform="rotate('+(i*19)+' '+xx.toFixed(1)+' '+yy.toFixed(1)+')" fill="'+(i%2?c.leaf2:c.leaf)+'"/>';}
  if(type==='maple'){for(let i=0;i<9;i++){const xx=73+(i*31)%76,yy=cy-16+(i%4)*13;canopy+='<path d="M'+xx+' '+yy+'l-7-5 2 8-7 3 9 2 3 8 3-8 8-2-7-4 1-7Z" fill="'+c.flower+'"/>';}}
 }
 if(stage>=4&&type!=='golden'&&type!=='cypress'&&type!=='juniper'&&type!=='willow'){
  const count=stage===4?7:type==='snowball'?25:type==='poinciana'?22:18;
  for(let i=0;i<count;i++){const x=72+((i*37+num*11)%77),y=cy-22+((i*17+num*7)%42);if(type==='snowball')flowers+='<circle cx="'+x+'" cy="'+y+'" r="'+(stage===4?4:5.6)+'" fill="'+(i%2?c.flower:c.flower2)+'" stroke="#fff" stroke-width="1"/>';else flowers+=flower(x,y,stage===4?5.2:6.4,i*31);}
 }
 if(stage===4){for(let i=0;i<10;i++){const x=75+(i*23+num*3)%70,y=cy-23+(i*11)%42;buds+='<circle cx="'+x+'" cy="'+y+'" r="3.3" fill="'+c.flower+'" stroke="'+c.flower2+'" stroke-width="1.2"/>';}}
 if(stage===3){flowers='';buds='';}
 const art=stage===1?seed:stage===2?sprout:'<ellipse cx="110" cy="177" rx="'+(stage===3?32:stage===4?57:69)+'" ry="7" fill="'+c.leaf+'" opacity=".22"/>'+trunk+canopy+buds+flowers;
 const overlay=locked?'<path d="M0 0h220v190H0z" fill="#081626" opacity=".58"/><circle cx="110" cy="89" r="25" fill="#101c30" fill-opacity=".8" stroke="#fff" stroke-opacity=".42"/><text x="110" y="101" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">?</text>':'';
 return '<svg viewBox="0 0 220 190" class="special-tree-stage special-tree-'+num+' stage-'+stage+'" role="img" aria-label="'+esc(s.name)+' · Giai đoạn '+stage+'"><defs><linearGradient id="seed'+num+'" x2=".2" y2="1"><stop stop-color="#fff0ae"/><stop offset=".48" stop-color="'+c.flower+'"/><stop offset="1" stop-color="'+c.bark+'"/></linearGradient><filter id="glow'+num+'"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="110" cy="92" r="'+(stage===5?76:stage===4?62:stage===3?48:30)+'" fill="'+c.flower+'" opacity="'+(stage===5 ? .08 : stage===4 ? .055 : .025)+'"/>'+art+overlay+'</svg>';
}
function commonTreeArt(s,level,locked){
 const num=Number(String(s.id).split('-')[1])||1,stage=Math.max(1,Math.min(3,Math.round(Number(level)||1)));
 const species={
 1:{style:'round',seed:'green',leaf:'#579d45',leaf2:'#9bcf5d',bark:'#765139',flower:'#e4d98e'},
 2:{style:'geranium',seed:'ovalPink',leaf:'#4c9348',leaf2:'#8ec65e',bark:'#79513d',flower:'#e967a0',flower2:'#ffc3d8'},
 3:{style:'tea',seed:'nut',leaf:'#2e7547',leaf2:'#86b851',bark:'#71513a',flower:'#fff4d8',flower2:'#e7f2d1'},
 4:{style:'eucalyptus',seed:'long',leaf:'#638c89',leaf2:'#b1c8bd',bark:'#718078',flower:'#d9e9e3'},
 5:{style:'banyan',seed:'oval',leaf:'#43853c',leaf2:'#98c64e',bark:'#79543a',flower:'#e8ca76'},
 6:{style:'daisy',seed:'narrow',leaf:'#579347',leaf2:'#a6cb5d',bark:'#7d593c',flower:'#fffdf0',flower2:'#f4c52b'},
 7:{style:'sau',seed:'roundNut',leaf:'#3d853e',leaf2:'#8fbc4d',bark:'#79543a',flower:'#dfe7a0'},
 8:{style:'phoenix',seed:'winged',leaf:'#398349',leaf2:'#8dbd48',bark:'#77503b',flower:'#e84b26',flower2:'#ff9b3e'},
 9:{style:'yellow',seed:'oval',leaf:'#65903a',leaf2:'#c4d64f',bark:'#76503a',flower:'#f4c526',flower2:'#ffe98a'},
 10:{style:'knowledge',seed:'glow',leaf:'#65c978',leaf2:'#d6f58b',bark:'#537d58',flower:'#8df5d6',flower2:'#f6e79a'},
 11:{style:'round',seed:'green',leaf:'#4c9845',leaf2:'#9cce60',bark:'#72523b',flower:'#e1e7bd'},
 12:{style:'birch',seed:'winged',leaf:'#74a84f',leaf2:'#bddb82',bark:'#e6e4c9',flower:'#f3f4dc'},
 13:{style:'redmaple',seed:'samara',leaf:'#c63f2e',leaf2:'#f07b43',bark:'#77513a',flower:'#ed5137'},
 14:{style:'cherry',seed:'ovalPink',leaf:'#548e4b',leaf2:'#a5c96f',bark:'#765039',flower:'#f3a4ca',flower2:'#ffe0ef'},
 15:{style:'tamarind',seed:'pod',leaf:'#43824a',leaf2:'#a0c968',bark:'#765139',flower:'#d7df9a'},
 16:{style:'mahogany',seed:'wingedPod',leaf:'#438447',leaf2:'#8fbd53',bark:'#77533a',flower:'#e6cd85'},
 17:{style:'bamboo',seed:'grain',leaf:'#418b49',leaf2:'#a2d264',bark:'#6f9343',flower:'#cfe88b'},
 18:{style:'mulberry',seed:'berry',leaf:'#377c43',leaf2:'#82b84f',bark:'#79523b',flower:'#b83f43',flower2:'#e98b72'},
 19:{style:'guava',seed:'small',leaf:'#4d934a',leaf2:'#a6cf66',bark:'#76513b',flower:'#fff8e8',flower2:'#9fc9a1'},
 20:{style:'starapple',seed:'dark',leaf:'#397947',leaf2:'#9aa94a',bark:'#72503b',flower:'#d9a64d',flower2:'#e8c56d'}
 };
 const c=species[num]||species[1],st=c.style;
 const petal=(x,y,r,fill,fill2,rot)=>'<g transform="translate('+x+' '+y+') rotate('+(rot||0)+')"><ellipse cx="0" cy="'+(-r*.63)+'" rx="'+(r*.34)+'" ry="'+(r*.68)+'" fill="'+fill2+'"/><ellipse cx="0" cy="'+(-r*.63)+'" rx="'+(r*.34)+'" ry="'+(r*.68)+'" fill="'+fill+'" transform="rotate(72)"/><ellipse cx="0" cy="'+(-r*.63)+'" rx="'+(r*.34)+'" ry="'+(r*.68)+'" fill="'+fill2+'" transform="rotate(144)"/><ellipse cx="0" cy="'+(-r*.63)+'" rx="'+(r*.34)+'" ry="'+(r*.68)+'" fill="'+fill+'" transform="rotate(216)"/><ellipse cx="0" cy="'+(-r*.63)+'" rx="'+(r*.34)+'" ry="'+(r*.68)+'" fill="'+fill2+'" transform="rotate(288)"/><circle r="'+(r*.22)+'" fill="#f4d267"/></g>';
 const leaf=(x,y,rx,ry,rot,color)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(rot||0)+' '+x+' '+y+')" fill="'+(color||c.leaf)+'" stroke="#e8f2b4" stroke-opacity=".25" stroke-width="1"/>';
 let art='';
 if(stage===1){
  if(c.seed==='samara') art='<g transform="rotate(-20 110 99)"><path d="M109 102Q63 50 42 80Q56 119 109 109Q161 73 178 96Q157 126 109 109Z" fill="#d96f42" stroke="#f5c18a" stroke-width="3"/><path d="M109 105Q79 87 49 81M109 105Q144 98 171 96" stroke="#fff0c2" stroke-width="2" fill="none"/><ellipse cx="109" cy="104" rx="11" ry="18" fill="#8d4d2e"/></g>';
  else if(c.seed==='winged'||c.seed==='wingedPod') art='<g transform="rotate(-28 110 102)"><path d="M108 107Q52 33 36 80Q52 119 108 114Q157 34 184 72Q161 116 108 114Z" fill="'+(c.seed==='winged'?'#bd9b70':'#c39a64')+'" stroke="#f3d6a1" stroke-width="3"/><ellipse cx="108" cy="108" rx="11" ry="22" fill="#765039"/><path d="M107 104Q72 77 43 80M109 104Q147 76 177 74" fill="none" stroke="#fff0cc" stroke-width="2"/></g>';
  else if(c.seed==='pod') art='<g transform="rotate(-32 110 102)"><path d="M68 111Q94 54 145 67Q162 77 140 104Q115 129 68 111Z" fill="#98613a" stroke="#e6bd7f" stroke-width="3"/><path d="M74 107Q117 93 145 70" stroke="#f5d39a" stroke-width="3" fill="none"/><path d="M89 101q7 5 13 4m9-16q8 4 13 3" stroke="#d9a968" stroke-width="2" fill="none"/></g>';
  else if(c.seed==='berry') art='<circle cx="110" cy="100" r="19" fill="#572c2b" stroke="#b98063" stroke-width="3"/><ellipse cx="103" cy="90" rx="6" ry="10" transform="rotate(35 103 90)" fill="#fff0cb" opacity=".5"/>';
  else if(c.seed==='glow') art='<circle cx="110" cy="100" r="34" fill="#7ff4c8" opacity=".16"/><path d="M110 130C76 113 83 77 111 70c27 11 32 44-1 60Z" fill="#448e62" stroke="#c9ffe2" stroke-width="3"/><path d="M109 124Q100 96 119 80" stroke="#fff5c9" stroke-width="3" fill="none"/><path d="M108 73l4-14 6 13" fill="#fff4aa"/>';
  else {
   const seedFill=c.seed==='green'?'#7fae45':c.seed==='ovalPink'?'#9b624d':c.seed==='nut'?'#70472e':c.seed==='long'?'#a18a69':c.seed==='narrow'?'#9c7652':c.seed==='roundNut'?'#8b6038':c.seed==='grain'?'#c69a55':c.seed==='dark'?'#3f2823':c.seed==='small'?'#b88b51':'#9d7048';
   const ry=c.seed==='narrow'?25:c.seed==='long'?31:21;
   art='<g transform="rotate(-27 110 101)"><path d="M110 '+(101-ry)+'C143 '+(101-ry*.55)+' 141 '+(101+ry*.7)+' 110 '+(101+ry)+'C79 '+(101+ry*.7)+' 77 '+(101-ry*.55)+' 110 '+(101-ry)+'Z" fill="'+seedFill+'" stroke="#e7c48b" stroke-width="3"/><path d="M110 '+(101+ry-4)+'Q99 100 112 '+(101-ry+6)+'" fill="none" stroke="#fff0c5" stroke-width="3" opacity=".7"/><ellipse cx="98" cy="91" rx="5" ry="10" fill="#fff5d7" opacity=".28"/></g>';
  }
 }else if(stage===2){
  const stem='<path d="M110 157Q110 126 110 93" stroke="'+c.bark+'" stroke-width="5" fill="none" stroke-linecap="round"/>';
  if(st==='bamboo') art='<path d="M105 160Q98 120 92 84M116 160Q120 126 128 94" stroke="#6f9b49" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M89 121l8 2m14 16 8 2m3-42 8 2" stroke="#d9ef9e" stroke-width="2"/>'+leaf(85,82,7,20,-35,c.leaf2)+leaf(136,91,7,21,34,c.leaf)+leaf(104,105,6,19,-20,c.leaf2);
  else if(st==='redmaple') art=stem+ '<path d="M110 113l-20-18 9 1-5-14 15 10 8-17 3 18 17-10-10 16 13 4-24 10Z" fill="'+c.leaf2+'" stroke="#ffd18d" stroke-width="2"/>';
  else if(st==='knowledge') art=stem+'<circle cx="110" cy="86" r="24" fill="#8fffd5" opacity=".18"/>'+leaf(88,103,13,7,-28,c.leaf)+leaf(133,100,14,8,24,c.leaf2)+leaf(104,76,11,19,-22,'#bbf7cf')+leaf(119,72,11,19,22,'#e8f7a5')+'<circle cx="110" cy="70" r="4" fill="#fff1a8"/>';
  else if(st==='bamboo') art='<path d="M110 160Q103 125 106 83" stroke="#6f9b49" stroke-width="6" fill="none"/>'+leaf(98,94,6,18,-48,c.leaf2)+leaf(120,106,6,19,42,c.leaf);
  else {
   const left=st==='feathery'||st==='tamarind'?-31:-22,right=st==='feathery'||st==='tamarind'?31:22;
   art=stem+leaf(110+left,109,st==='tea'?9:13,st==='tea'?19:11,-48,c.leaf)+leaf(110+right,101,st==='tea'?9:13,st==='tea'?19:11,48,c.leaf2);
   art+=leaf(110,83,st==='birch'?8:10,st==='birch'?18:14,-8,c.leaf2);
   if(st==='cherry'||st==='geranium'||st==='daisy')art+='<circle cx="110" cy="66" r="5" fill="'+c.flower+'" stroke="'+(c.flower2||'#fff1dc')+'" stroke-width="2"/>';
   if(st==='phoenix'||st==='tamarind')for(let i=0;i<4;i++){art+=leaf(82+i*18,93-i*7,5,13,(i%2?35:-35),i%2?c.leaf:c.leaf2);}
  }
 }else{
  const ground='<ellipse cx="110" cy="177" rx="72" ry="7" fill="'+c.leaf+'" opacity=".2"/>';
  if(st==='bamboo'){
   let canes='';for(let i=0;i<7;i++){const x=65+i*15,h=82+(i%3)*18;canes+='<path d="M'+x+' 172Q'+(x-3)+' '+(172-h*.55)+' '+(x+3)+' '+(172-h)+'" stroke="'+(i%2?c.leaf:c.leaf2)+'" stroke-width="'+(i%3===0?7:5)+'" fill="none" stroke-linecap="round"/><path d="M'+(x-2)+' '+(172-h*.42)+'l9 2m-12 '+(h*.25)+'l10 2" stroke="#dff2a4" stroke-width="1.8"/>';}
   art=ground+canes+leaf(95,78,6,18,-50,c.leaf2)+leaf(141,91,6,20,50,c.leaf)+leaf(79,104,5,16,-55,c.leaf2)+leaf(155,113,5,17,52,c.leaf);
  }else if(st==='birch'){
   art=ground+'<path d="M108 174Q102 108 112 45M111 120Q89 94 77 70M112 107Q136 83 146 56M110 89Q96 71 95 53" stroke="'+c.bark+'" stroke-width="5" fill="none" stroke-linecap="round"/>';
   for(let i=0;i<13;i++){const x=80+(i*17)%62,y=47+(i*19)%71;art+=leaf(x,y,6+(i%3),11+(i%4)*2,(i%2?45:-35),i%2?c.leaf:c.leaf2);}
  }else if(st==='willow'){
   art=ground+'<path d="M110 174Q109 116 111 76M109 103Q84 73 69 73M111 104Q137 72 153 70" stroke="'+c.bark+'" stroke-width="8" fill="none" stroke-linecap="round"/>';
   for(let i=0;i<17;i++){const x=61+i*6,y=77+(i%4)*5,h=33+(i%5)*8;art+='<path d="M'+x+' '+y+'Q'+(x-8)+' '+(y+h*.55)+' '+(x-3)+' '+(y+h)+'" stroke="'+(i%2?c.leaf:c.leaf2)+'" stroke-width="5" fill="none" stroke-linecap="round"/>';art+=leaf(x-3,y+h-6,4,9,-14,c.leaf2);}
  }else if(st==='feathery'||st==='phoenix'||st==='tamarind'){
   art=ground+'<path d="M110 174Q108 126 110 96" stroke="'+c.bark+'" stroke-width="7" fill="none"/>';
   for(let i=0;i<7;i++){const bx=110+(i%2?1:-1)*(12+i*3),by=108-i*8;art+='<path d="M110 '+(145-i*5)+'Q'+bx+' '+(by+15)+' '+bx+' '+by+'" stroke="'+c.bark+'" stroke-width="2.5" fill="none"/>';for(let j=0;j<5;j++)art+=leaf(bx+(i%2?1:-1)*(j*5+3),by+j*5,3.5,8,(i%2?42:-42),j%2?c.leaf:c.leaf2);}
  }else{
   const crown=st==='banyan'?{rx:68,ry:31,cy:75}:st==='mahogany'?{rx:61,ry:27,cy:75}:st==='daisy'?{rx:53,ry:25,cy:119}:st==='geranium'?{rx:45,ry:25,cy:116}:st==='tea'?{rx:52,ry:29,cy:111}:st==='cherry'?{rx:53,ry:40,cy:65}:st==='yellow'?{rx:58,ry:32,cy:67}:st==='redmaple'?{rx:58,ry:32,cy:67}:st==='eucalyptus'?{rx:43,ry:38,cy:65}:st==='knowledge'?{rx:54,ry:38,cy:65}:{rx:53,ry:31,cy:75};
   art=ground+'<path d="M110 174Q106 131 110 99M109 139Q81 105 63 97M110 129Q138 98 158 87" stroke="'+c.bark+'" stroke-width="'+(st==='mahogany'||st==='banyan'?9:7)+'" fill="none" stroke-linecap="round"/>';
   if(st==='banyan')art+='<path d="M75 111Q74 145 70 169M145 108Q147 145 151 169" stroke="'+c.bark+'" stroke-width="3" fill="none"/>';
   if(st==='mahogany')art+='<path d="M110 112Q110 77 110 58" stroke="'+c.bark+'" stroke-width="5" fill="none"/>';
   const {rx,ry,cy}=crown;
   if(st==='eucalyptus') {
    for(let i=0;i<13;i++){const x=72+(i*23)%77,y=48+(i*17)%81;art+=leaf(x,y,6+(i%3),12+(i%4),i*29,i%2?c.leaf:c.leaf2);}
   } else {
    art+='<ellipse cx="110" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+c.leaf+'" opacity=".94"/>';
    const clumps=st==='yellow'?15:st==='redmaple'?14:st==='cherry'?15:st==='knowledge'?17:12;
    for(let i=0;i<clumps;i++){const ang=i*Math.PI*2/clumps,x=110+Math.cos(ang)*rx*.72,y=cy+Math.sin(ang)*ry*.64,rad=st==='knowledge'?12:st==='cherry'?12:st==='redmaple'?12:14;art+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(rad*1.2)+'" ry="'+rad+'" fill="'+(i%2?c.leaf2:c.leaf)+'"/>';}
   }
   if(st==='geranium'||st==='daisy'||st==='tea'||st==='cherry'||st==='yellow'||st==='redmaple'||st==='knowledge'||st==='guava'||st==='starapple'||st==='mulberry'){
    const fill=st==='daisy'?'#fffdf4':st==='tea'||st==='guava'?'#fff8e7':st==='cherry'?'#f6a5cc':st==='yellow'?'#f4c72d':st==='redmaple'?'#ee5532':st==='knowledge'?'#e7fb9b':st==='starapple'?'#e7b75e':st==='mulberry'?'#a83e42':'#eb729c';
    for(let i=0;i<(st==='cherry'?20:st==='yellow'?18:st==='daisy'?13:st==='knowledge'?16:10);i++){
     const x=75+((i*29+num*9)%72),y=cy-ry*.65+((i*17+num*3)%(Math.max(12,ry*1.25)));
     if(st==='mulberry'){art+='<circle cx="'+x+'" cy="'+y+'" r="3.3" fill="'+fill+'"/>';continue;}
     if(st==='guava'||st==='tea') {art+='<circle cx="'+x+'" cy="'+y+'" r="3.2" fill="'+fill+'" stroke="#d9e9b9" stroke-width="1"/>';continue;}
     art+=petal(x,y,st==='cherry'?6:st==='yellow'?5:5,fill,c.flower2||'#fff1d9',i*31);
    }
   }
   if(st==='phoenix')for(let i=0;i<9;i++)art+=petal(75+(i*27)%70,60+(i*13)%27,5,'#ee5628','#ffb34b',i*20);
   if(st==='knowledge')art+='<circle cx="110" cy="72" r="63" fill="#9afad5" opacity=".08"/><path d="M55 67l-9-14 15 3m90 4 10-15-2 18" stroke="#f7edaa" stroke-width="2" fill="none"/>';
  }
  if(locked)art+='<rect x="0" y="0" width="220" height="190" fill="#101827" opacity=".58"/><circle cx="110" cy="90" r="25" fill="#101c30" fill-opacity=".8" stroke="#fff" stroke-opacity=".42"/><text x="110" y="102" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">?</text>';
  return '<svg viewBox="0 0 220 190" class="common-tree-stage common-tree-'+num+' stage-'+stage+'" role="img" aria-label="'+esc(s.name)+' · Giai đoạn '+stage+'">'+(st==='knowledge'?'<defs><filter id="common-glow-'+num+'"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#common-glow-'+num+')">':'')+art+(st==='knowledge'?'</g>':'')+'</svg>';
 }
 if(locked)art+='<rect x="0" y="0" width="220" height="190" fill="#101827" opacity=".58"/><circle cx="110" cy="90" r="25" fill="#101c30" fill-opacity=".8" stroke="#fff" stroke-opacity=".42"/><text x="110" y="102" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">?</text>';
 return '<svg viewBox="0 0 220 190" class="common-tree-stage common-tree-'+num+' stage-'+stage+'" role="img" aria-label="'+esc(s.name)+' · Giai đoạn '+stage+'">'+art+'</svg>';
}
function legendaryTreeArt(s,level,locked){
 const id=Number(String(s.id).split('-')[1])||65,stage=Math.max(1,Math.min(11,Math.round(Number(level)||1)));
 const cfg={
 65:{kind:'galaxy',leaf:'#8b8cff',leaf2:'#d7c4ff',trunk:'#7666aa',glow:'#83bfff',accent:'#ffe2a2'},
 66:{kind:'life',leaf:'#4f9d47',leaf2:'#c3e76f',trunk:'#80583a',glow:'#a9ff9b',accent:'#f9e58c'},
 67:{kind:'bloom',leaf:'#477f60',leaf2:'#a2c87b',trunk:'#79516a',glow:'#ffc6ee',accent:'#fff0bb'},
 68:{kind:'wisdom',leaf:'#d4b15c',leaf2:'#fff0a0',trunk:'#785b38',glow:'#ffdd80',accent:'#fff4c7'},
 69:{kind:'light',leaf:'#c3e6f6',leaf2:'#f8ffff',trunk:'#8ab5d0',glow:'#bcecff',accent:'#fff8d5'},
 70:{kind:'eternal',leaf:'#b78bff',leaf2:'#ffe08a',trunk:'#8b6a55',glow:'#f7c9ff',accent:'#fff0a2'}
 };
 const c=cfg[id]||cfg[65],kind=c.kind,uid='legend-'+id;
 const star=(x,y,r,opacity)=>'<path d="M'+x+' '+(y-r*2)+'L'+(x+r*.48)+' '+(y-r*.48)+'L'+(x+r*2)+' '+y+'L'+(x+r*.48)+' '+(y+r*.48)+'L'+x+' '+(y+r*2)+'L'+(x-r*.48)+' '+(y+r*.48)+'L'+(x-r*2)+' '+y+'L'+(x-r*.48)+' '+(y-r*.48)+'Z" fill="'+c.accent+'" opacity="'+(opacity||'.9')+'"/>';
 const leaf=(x,y,k,rot,color)=>'<path d="M'+x+' '+y+'Q'+(x-13*k)+' '+(y-22*k)+' '+(x+3*k)+' '+(y-31*k)+'Q'+(x+23*k)+' '+(y-19*k)+' '+x+' '+y+'Z" transform="rotate('+(rot||0)+' '+x+' '+y+')" fill="'+(color||c.leaf)+'" stroke="'+c.leaf2+'" stroke-width="1.5"/>';
 const blossom=(x,y,r)=>'<g transform="translate('+x+' '+y+')"><ellipse cx="0" cy="'+(-r)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.leaf2+'"/><ellipse cx="0" cy="'+(-r)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.glow+'" transform="rotate(72)"/><ellipse cx="0" cy="'+(-r)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.leaf2+'" transform="rotate(144)"/><ellipse cx="0" cy="'+(-r)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.glow+'" transform="rotate(216)"/><ellipse cx="0" cy="'+(-r)+'" rx="'+(r*.34)+'" ry="'+(r*.72)+'" fill="'+c.leaf2+'" transform="rotate(288)"/><circle r="'+(r*.25)+'" fill="'+c.accent+'"/></g>';
 let bg='',decor='',tree='',fx='';
 if(kind==='galaxy'){
  bg='<rect width="320" height="230" fill="url(#bg'+uid+')"/><path d="M0 164Q70 132 139 164T320 147V230H0Z" fill="#171c46"/><path d="M0 185Q90 158 174 188T320 169V230H0Z" fill="#25234f"/>';
  for(let i=0;i<26;i++){const x=(i*71+id*9)%320,y=(i*37+13)%135;decor+=star(x,y,(i%3)+1,i%4===0?'.45':'.8');}
  decor+='<ellipse cx="166" cy="78" rx="'+(58+stage*2)+'" ry="'+(16+stage*.35)+'" transform="rotate(-24 166 78)" fill="none" stroke="#8faaff" stroke-width="3" opacity=".45"/><ellipse cx="166" cy="78" rx="'+(40+stage*2)+'" ry="'+(9+stage*.25)+'" transform="rotate(-24 166 78)" fill="none" stroke="#f4c8ff" stroke-width="2" opacity=".5"/>';
  tree='<path d="M160 188Q154 157 162 128Q149 111 123 99M160 143Q177 112 202 96M160 164Q133 141 113 136M161 158Q183 139 213 131" fill="none" stroke="'+c.trunk+'" stroke-width="'+(3+stage*.75)+'" stroke-linecap="round"/>';
 }else if(kind==='life'){
  bg='<rect width="320" height="230" fill="url(#bg'+uid+')"/><path d="M0 126Q46 73 93 119T188 107T320 113V230H0Z" fill="#214e3b"/><path d="M0 168Q70 134 154 167T320 154V230H0Z" fill="#163d32"/>';
  for(let i=0;i<18;i++){const x=(i*83+22)%320,y=12+(i*29)%118;decor+='<circle cx="'+x+'" cy="'+y+'" r="'+(10+i%12)+'" fill="'+(i%2?'#39784d':'#55965a')+'" opacity=".3"/>';if(i%3===0)decor+=star(x+12,y+9,2,'.7');}
  tree='<path d="M160 190Q147 154 160 121M158 158Q128 133 106 110M159 148Q187 116 210 102M158 172Q125 161 111 144M161 165Q191 150 217 134" fill="none" stroke="'+c.trunk+'" stroke-width="'+(4+stage*.65)+'" stroke-linecap="round"/>';
 }else if(kind==='bloom'){
  bg='<rect width="320" height="230" fill="url(#bg'+uid+')"/><path d="M0 133Q45 101 99 137T201 122T320 134V230H0Z" fill="#594069"/><path d="M0 183Q75 158 146 181T320 166V230H0Z" fill="#2d3353"/>';
  for(let i=0;i<32;i++){const x=(i*47+9)%320,y=(i*29+17)%180;decor+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3+1)+'" fill="'+(i%2?'#ffd2f0':'#d6c7ff')+'" opacity=".65"/>';}
  tree='<path d="M160 191Q157 156 161 119M160 157Q127 126 105 102M160 151Q185 121 213 100M160 170Q130 155 101 143M160 165Q194 151 222 132" fill="none" stroke="'+c.trunk+'" stroke-width="'+(4+stage*.62)+'" stroke-linecap="round"/>';
 }else if(kind==='wisdom'){
  bg='<rect width="320" height="230" fill="url(#bg'+uid+')"/><path d="M0 25H320V176H0Z" fill="#352a32" opacity=".42"/>';
  for(let row=0;row<2;row++)for(let i=0;i<12;i++){const x=i*28+7,y=36+row*52;decor+='<rect x="'+x+'" y="'+y+'" width="18" height="38" rx="2" fill="'+(['#8e6738','#b48d52','#5d7180','#9b6049'][i%4])+'" stroke="#e7c77c" stroke-opacity=".55"/><path d="M'+(x+4)+' '+(y+7)+'h10m-10 5h10" stroke="#f4e4b8" opacity=".55"/>';}
  decor+='<path d="M0 178H320" stroke="#d4a95e" stroke-width="4"/>';
  tree='<path d="M160 190Q155 156 160 119M159 156Q128 126 101 106M160 148Q189 121 216 98M159 174Q129 156 103 147M160 166Q194 151 222 133" fill="none" stroke="'+c.trunk+'" stroke-width="'+(4+stage*.65)+'" stroke-linecap="round"/>';
 }else if(kind==='light'){
  bg='<rect width="320" height="230" fill="url(#bg'+uid+')"/><path d="M0 135L62 77 111 124 170 60 229 126 277 82 320 132V230H0Z" fill="#293f60"/><path d="M0 164L72 111 127 159 189 105 252 157 320 111V230H0Z" fill="#1a314b"/>';
  decor+='<path d="M0 50Q70 0 142 46T320 35" fill="none" stroke="#96e8ff" stroke-width="13" opacity=".17"/><path d="M0 68Q76 18 154 62T320 53" fill="none" stroke="#e8d8ff" stroke-width="6" opacity=".25"/>';
  for(let i=0;i<21;i++){const x=(i*59+17)%320,y=(i*31+9)%133;decor+=star(x,y,(i%3)+1,'.8');}
  tree='<path d="M160 190Q156 154 160 119M159 157Q130 126 108 104M160 149Q188 118 212 99M159 174Q130 155 106 141M160 167Q190 153 220 132" fill="none" stroke="'+c.trunk+'" stroke-width="'+(4+stage*.65)+'" stroke-linecap="round"/>';
 }else{
  bg='<rect width="320" height="230" fill="url(#bg'+uid+')"/><path d="M0 151L48 113 87 139 129 91 176 140 231 99 274 132 320 99V230H0Z" fill="#2d2c55"/><path d="M0 178L72 139 127 171 192 134 256 168 320 142V230H0Z" fill="#191e41"/>';
  for(let i=0;i<19;i++){const x=(i*61+13)%320,y=(i*23+5)%127;decor+=star(x,y,(i%3)+1,'.85');}
  decor+='<ellipse cx="237" cy="49" rx="31" ry="9" fill="none" stroke="#eacb7b" stroke-width="2" transform="rotate(-18 237 49)"/><circle cx="237" cy="49" r="10" fill="#d8a8ff" opacity=".6"/>';
  tree='<path d="M160 191Q155 155 160 120M159 155Q127 126 101 105M160 148Q190 117 216 96M159 174Q130 154 105 143M160 165Q192 148 223 129" fill="none" stroke="'+c.trunk+'" stroke-width="'+(4+stage*.7)+'" stroke-linecap="round"/>';
 }
 if(stage===1)tree='<ellipse cx="160" cy="147" rx="16" ry="23" transform="rotate(27 160 147)" fill="'+c.leaf+'" stroke="'+c.accent+'" stroke-width="3"/><path d="M153 156Q156 140 169 131" fill="none" stroke="#fff4d1" stroke-width="2"/><circle cx="151" cy="138" r="4" fill="#fff" opacity=".55"/>';
 else if(stage===2)tree='<path d="M160 188Q158 162 160 133" stroke="'+c.trunk+'" stroke-width="5" fill="none" stroke-linecap="round"/>'+leaf(146,144,1.15,-46,c.leaf)+leaf(174,136,1.15,46,c.leaf2)+(kind==='bloom'?blossom(161,122,5):'');
 else if(stage===3)tree+='<path d="M160 188Q158 159 160 135" stroke="'+c.trunk+'" stroke-width="5" fill="none"/>'+leaf(144,143,1,-48,c.leaf)+leaf(176,135,1,46,c.leaf2)+leaf(160,119,.82,0,c.leaf2);
 else if(stage>=5){
  const rx=22+(stage-4)*6.2,ry=12+(stage-4)*3.4,cy=Math.max(55,105-stage*2.1);
  if(kind==='galaxy'){
   tree+='<ellipse cx="160" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="url(#nebula'+uid+')" opacity=".88"/>';
   for(let i=0;i<Math.min(16,stage*2);i++){const x=160+Math.cos(i*2.4)*rx*.8,y=cy+Math.sin(i*2.4)*ry*.8;tree+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(1.6+i%3)+'" fill="'+(i%2?'#fff1c7':'#d9caff')+'"/>';}
  }else if(kind==='life'){
   for(let i=0;i<Math.min(24,stage*3);i++){const x=160+Math.cos(i*2.4)*rx*.76,y=cy+Math.sin(i*2.4)*ry*.75;tree+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(4+(i%3)*1.7)+'" fill="'+(i%2?c.leaf:c.leaf2)+'" stroke="#dffca7" stroke-opacity=".4"/>';}
  }else if(kind==='bloom'){
   for(let i=0;i<Math.min(27,stage*3);i++){const x=160+Math.cos(i*2.4)*rx*.82,y=cy+Math.sin(i*2.4)*ry*.78;tree+=blossom(x.toFixed(1),y.toFixed(1),stage>=8?6:4.6);}
   if(stage>=8)for(let i=0;i<6;i++){const x=119+i*16;tree+='<path d="M'+x+' '+(cy+6)+'Q'+(x-9)+' '+(cy+28)+' '+(x-4)+' '+(cy+45)+'" stroke="#a7cc88" stroke-width="2.4" fill="none"/>';}
  }else if(kind==='wisdom'){
   for(let i=0;i<Math.min(21,stage*2.5);i++){const x=160+Math.cos(i*2.4)*rx*.8,y=cy+Math.sin(i*2.4)*ry*.75;tree+=leaf(x.toFixed(1),y.toFixed(1),.55,i*31,i%2?c.leaf:c.leaf2);}
   if(stage>=7)tree+='<g transform="translate(160 '+(cy-3)+')"><path d="M0 0Q-16-14-29-7V19Q-15 10 0 22Q15 10 29 19V-7Q16-14 0 0Z" fill="#f4d68c" stroke="#fff0c5" stroke-width="1.8"/><path d="M0 0V22" stroke="#89663e" stroke-width="1.6"/></g>';
   if(stage>=8)for(let i=0;i<4;i++){const x=78+i*55;tree+='<g transform="translate('+x+' '+(116+(i%2)*18)+')"><rect x="-7" y="-11" width="14" height="22" rx="1" fill="#e6c36b" stroke="#fff0a8" stroke-width="1.5"/><path d="M-3-5h7m-7 5h7m-7 5h7" stroke="#896337" stroke-width="1"/></g>';}
  }else if(kind==='light'){
   for(let i=0;i<Math.min(21,stage*2.5);i++){const x=160+Math.cos(i*2.4)*rx*.8,y=cy+Math.sin(i*2.4)*ry*.75;tree+='<path d="M'+x+' '+(y+5)+'l-6-8 6-13 7 13Z" fill="'+(i%2?c.leaf:c.leaf2)+'" stroke="#fff" stroke-width="1"/>';}
  }else{
   for(let i=0;i<Math.min(23,stage*2.5);i++){const x=160+Math.cos(i*2.4)*rx*.78,y=cy+Math.sin(i*2.4)*ry*.75;tree+=leaf(x.toFixed(1),y.toFixed(1),.62,i*36,i%2?c.leaf:c.leaf2);}
  }
 }
 if(stage>=7)for(let i=0;i<stage-5;i++){const x=79+(i*31)%165,y=41+(i*23)%105;fx+=star(x,y,i%2?1.8:2.6,'.9');}
 if(stage>=8&&kind==='life')tree+='<path d="M160 190Q123 208 96 207M160 190Q195 212 226 204M160 189Q145 212 142 224" stroke="#a5794c" stroke-width="4" fill="none"/>';
 if(stage>=9&&kind==='galaxy')fx+='<ellipse cx="160" cy="91" rx="88" ry="27" transform="rotate(-24 160 91)" fill="none" stroke="#b3bfff" stroke-width="2" opacity=".7"/>';
 if(stage>=10&&(kind==='eternal'||kind==='light'||kind==='galaxy'))fx+='<ellipse cx="160" cy="95" rx="104" ry="39" transform="rotate(-16 160 95)" fill="none" stroke="'+c.accent+'" stroke-width="2.5" opacity=".75"/><ellipse cx="160" cy="95" rx="94" ry="29" transform="rotate(21 160 95)" fill="none" stroke="'+c.glow+'" stroke-width="1.6" opacity=".65"/>';
 if(stage===11)fx+='<circle cx="160" cy="92" r="76" fill="none" stroke="'+c.accent+'" stroke-width="1.5" stroke-dasharray="3 7" opacity=".75"/>'+star(56,64,4,1)+star(260,55,4,1)+star(246,146,3,1);
 if(stage>=6&&kind==='wisdom')fx+='<circle cx="160" cy="91" r="'+(30+stage*3)+'" fill="none" stroke="#f6dc91" stroke-width="1.4" stroke-dasharray="2 5" opacity=".65"/>';
 if(stage>=8&&kind==='light')fx+='<path d="M28 66Q93 20 160 59T292 53" fill="none" stroke="#b7edff" stroke-width="5" opacity=".35"/>';
 if(stage>=6&&kind==='bloom')for(let i=0;i<8;i++)fx+='<path d="M'+(90+i*20)+' 126q-11 24 2 41" stroke="#d8b4da" stroke-width="2" fill="none"/>';
 const overlay=locked?'<rect width="320" height="230" fill="#080d1f" opacity=".64"/><circle cx="160" cy="104" r="24" fill="#121b39" stroke="'+c.accent+'" stroke-opacity=".75" stroke-width="2"/><text x="160" y="114" text-anchor="middle" font-size="32" font-weight="900" fill="#fff">?</text>':'';
 const start=kind==='galaxy'?'#080d29':kind==='life'?'#0b3326':kind==='bloom'?'#211739':kind==='wisdom'?'#261b23':kind==='light'?'#112d48':'#11142f';
 const end=kind==='life'?'#163c30':kind==='bloom'?'#4a3459':kind==='light'?'#243e5b':'#080f28';
 const defs='<defs><linearGradient id="bg'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+start+'"/><stop offset="1" stop-color="'+end+'"/></linearGradient><radialGradient id="nebula'+uid+'"><stop stop-color="'+c.glow+'" stop-opacity=".95"/><stop offset=".48" stop-color="'+c.leaf+'" stop-opacity=".55"/><stop offset="1" stop-color="'+c.glow+'" stop-opacity="0"/></radialGradient><filter id="glow'+uid+'"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
 const sceneOverlay=kind==='wisdom'?'<g opacity=".75"><rect x="20" y="64" width="44" height="84" rx="3" fill="#513b31" stroke="#c49d59" stroke-width="2"/><path d="M28 76h28M28 90h28M28 104h28M28 118h28" stroke="#d9bd78" stroke-width="3"/><rect x="256" y="58" width="44" height="91" rx="3" fill="#46313a" stroke="#c49d59" stroke-width="2"/><path d="M264 72h28M264 86h28M264 100h28M264 114h28" stroke="#d9bd78" stroke-width="3"/></g>':kind==='light'?'<path d="M0 181Q57 162 110 181T220 177T320 172" fill="none" stroke="#d9efff" stroke-width="2" opacity=".45"/>':kind==='bloom'?'<g opacity=".62"><ellipse cx="52" cy="188" rx="42" ry="12" fill="#a66caa"/><ellipse cx="270" cy="186" rx="38" ry="11" fill="#a66caa"/></g>':'';
 return '<svg viewBox="0 0 320 230" class="legendary-tree legendary-tree-'+id+' stage-'+stage+'" role="img" aria-label="'+esc(s.name)+' · Giai đoạn '+stage+'"><title>'+esc(s.name)+' - '+kind+' - Stage '+stage+'</title>'+defs+'<g class="legendary-scenery">'+bg+sceneOverlay+decor+'</g><g filter="url(#glow'+uid+')">'+tree+'</g><g class="legendary-effects">'+fx+'</g>'+overlay+'</svg>';
}
function rarityFrameClass(rarity){
 return rarity==='Huyền thoại'?'rarity-frame-legendary':rarity==='Sử thi'?'rarity-frame-epic':rarity==='Hiếm'?'rarity-frame-rare':rarity==='Đặc biệt'?'rarity-frame-special':'rarity-frame-common';
}
function rareEpicTreeArt(s,level,locked){
 const id=Number(String(s.id).split('-')[1])||36,isEpic=s.rarity==='Sử thi',max=isEpic?9:7,stage=Math.max(1,Math.min(max,Math.round(Number(level)||1)));
 const configs={
 36:{name:'Hoa Giấy',kind:'blossom',leaf:'#477e49',leaf2:'#a8c86a',trunk:'#76503b',flower:'#e86ab0',flower2:'#ffd0e6',accent:'#ef9bc9'},
 37:{name:'Tử Đằng',kind:'willow',leaf:'#547d4e',leaf2:'#b4c877',trunk:'#72523d',flower:'#a77be8',flower2:'#e0c9ff',accent:'#d7b4ff'},
 38:{name:'Sơn Trà',kind:'round',leaf:'#35784a',leaf2:'#88b85c',trunk:'#79533b',flower:'#ef8056',flower2:'#ffd0a9',accent:'#ffbe80'},
 39:{name:'Mộc Hương',kind:'round',leaf:'#4b8248',leaf2:'#a3c873',trunk:'#765039',flower:'#f2d56e',flower2:'#fff1ba',accent:'#ffe59a'},
 40:{name:'Ngân Hạnh',kind:'fan',leaf:'#6c9950',leaf2:'#e0bd58',trunk:'#805a3d',flower:'#e8c95e',flower2:'#fff0b2',accent:'#ffe18a'},
 41:{name:'Hồng Môn',kind:'heart',leaf:'#287d5a',leaf2:'#79bd84',trunk:'#6d503b',flower:'#e65364',flower2:'#ffb5b8',accent:'#ff818d'},
 42:{name:'Cẩm Tú Cầu',kind:'blossom',leaf:'#4d8b60',leaf2:'#9ac982',trunk:'#765540',flower:'#8c9df0',flower2:'#e0e2ff',accent:'#c6c7ff'},
 43:{name:'Mai Trắng',kind:'blossom',leaf:'#4d8248',leaf2:'#aacb7b',trunk:'#77523b',flower:'#f5f1df',flower2:'#fffefa',accent:'#e9e5ca'},
 44:{name:'Liễu Rủ',kind:'willow',leaf:'#568b48',leaf2:'#c5d978',trunk:'#76533b',flower:'#e0e9a1',flower2:'#f7f7cf',accent:'#e8e8a4'},
 45:{name:'Mộc Đơn',kind:'blossom',leaf:'#3f7547',leaf2:'#9fc36e',trunk:'#79523c',flower:'#d94f80',flower2:'#ffc5d7',accent:'#f78caf'},
 46:{name:'Tường Vi',kind:'blossom',leaf:'#43834c',leaf2:'#a6cc75',trunk:'#75513b',flower:'#ef83ad',flower2:'#ffd4e3',accent:'#ffc0d9'},
 47:{name:'Anh Đào Nhật',kind:'blossom',leaf:'#427e4d',leaf2:'#9ec46e',trunk:'#74503a',flower:'#f4a2ce',flower2:'#ffe1ef',accent:'#ffc8df'},
 48:{name:'Sồi Cổ Thụ',kind:'broad',leaf:'#386f43',leaf2:'#91b857',trunk:'#755039',flower:'#b9a36b',flower2:'#e6d5a5',accent:'#d8bc7c'},
 49:{name:'Hoa Ban',kind:'blossom',leaf:'#4d814d',leaf2:'#9ebd69',trunk:'#79543a',flower:'#b68adf',flower2:'#f0d6ff',accent:'#e2c2fa'},
 50:{name:'Nguyệt Quế',kind:'round',leaf:'#2c764d',leaf2:'#79b879',trunk:'#78523c',flower:'#fff2d0',flower2:'#fffdf2',accent:'#f1e2b4'},
 51:{name:'Đỗ Quyên',kind:'blossom',leaf:'#3b8050',leaf2:'#96c76d',trunk:'#78513b',flower:'#df5595',flower2:'#ffbad8',accent:'#f79cc7'},
 52:{name:'Tuyết Tùng',kind:'conifer',leaf:'#276c59',leaf2:'#78b59a',trunk:'#74523d',flower:'#a5ddc3',flower2:'#dcf6e4',accent:'#b9f0db'},
 53:{name:'Thanh Phong',kind:'broad',leaf:'#287f78',leaf2:'#91d1ae',trunk:'#725039',flower:'#b5dbb4',flower2:'#edf5d1',accent:'#b6e9d5'},
 54:{name:'Huyết Phong',kind:'broad',leaf:'#9c372f',leaf2:'#ef8651',trunk:'#754431',flower:'#ef633f',flower2:'#ffd08b',accent:'#ff9e61'},
 55:{name:'Cát Tường',kind:'blossom',leaf:'#567e50',leaf2:'#aecb77',trunk:'#76503b',flower:'#9c70d1',flower2:'#ebd4ff',accent:'#d6b3ff'},
 56:{name:'Ánh Dương',kind:'round',leaf:'#477d3e',leaf2:'#b6ca58',trunk:'#80533a',flower:'#f3c530',flower2:'#fff09a',accent:'#ffe179'},
 57:{name:'Ô Liu',kind:'olive',leaf:'#557e4c',leaf2:'#b6b77a',trunk:'#82634a',flower:'#d4c58e',flower2:'#eee6c3',accent:'#e4d49b'},
 58:{name:'Long Não',kind:'broad',leaf:'#26765c',leaf2:'#82bb8b',trunk:'#76523b',flower:'#bde0a3',flower2:'#eef4c8',accent:'#bde7bd'},
 59:{name:'Sakura Vàng',kind:'blossom',leaf:'#5a8b4b',leaf2:'#d3c66c',trunk:'#815b43',flower:'#f2bd65',flower2:'#fff0bb',accent:'#ffe19a'},
 60:{name:'Bồ Đề',kind:'heart',leaf:'#477f4a',leaf2:'#b3ce6d',trunk:'#79533b',flower:'#e9d38c',flower2:'#fff1bf',accent:'#f4dfa0'},
 61:{name:'Huyền Vũ',kind:'round',leaf:'#1d665e',leaf2:'#62b5a5',trunk:'#4e4b50',flower:'#63c5c1',flower2:'#c6fff0',accent:'#8eeadd'},
 62:{name:'Phù Tang',kind:'blossom',leaf:'#39764b',leaf2:'#9ebd63',trunk:'#734b36',flower:'#df4d36',flower2:'#ffb66f',accent:'#ffd07f'},
 63:{name:'Hoa Anh Túc',kind:'poppy',leaf:'#3e7445',leaf2:'#9fbd62',trunk:'#765039',flower:'#e84d49',flower2:'#ffc4a8',accent:'#ffd27b'},
 64:{name:'Ngọc Bích',kind:'round',leaf:'#1c8270',leaf2:'#85d8bb',trunk:'#76573d',flower:'#b0e0b6',flower2:'#e9ffcf',accent:'#c2ffe2'}
 };
 const c=configs[id]||configs[36],uid='tier-'+id;
 const seedGrad='seed-'+uid,glow='glow-'+uid,back='back-'+uid;
 const star=(x,y,r)=>'<path d="M'+x+' '+(y-r*2)+'L'+(x+r*.5)+' '+(y-r*.5)+'L'+(x+r*2)+' '+y+'L'+(x+r*.5)+' '+(y+r*.5)+'L'+x+' '+(y+r*2)+'L'+(x-r*.5)+' '+(y+r*.5)+'L'+(x-r*2)+' '+y+'L'+(x-r*.5)+' '+(y-r*.5)+'Z" fill="'+c.accent+'"/>';
 const leaf=(x,y,scale,rot,color)=>'<path d="M'+x+' '+y+'Q'+(x-12*scale)+' '+(y-22*scale)+' '+(x+3*scale)+' '+(y-30*scale)+'Q'+(x+21*scale)+' '+(y-18*scale)+' '+x+' '+y+'Z" transform="rotate('+(rot||0)+' '+x+' '+y+')" fill="'+(color||c.leaf)+'" stroke="'+c.leaf2+'" stroke-width="1.2"/>';
 const flower=(x,y,r)=>'<g transform="translate('+x+' '+y+')"><ellipse cx="0" cy="'+(-r*.65)+'" rx="'+(r*.36)+'" ry="'+(r*.7)+'" fill="'+c.flower2+'"/><ellipse cx="0" cy="'+(-r*.65)+'" rx="'+(r*.36)+'" ry="'+(r*.7)+'" fill="'+c.flower+'" transform="rotate(72)"/><ellipse cx="0" cy="'+(-r*.65)+'" rx="'+(r*.36)+'" ry="'+(r*.7)+'" fill="'+c.flower2+'" transform="rotate(144)"/><ellipse cx="0" cy="'+(-r*.65)+'" rx="'+(r*.36)+'" ry="'+(r*.7)+'" fill="'+c.flower+'" transform="rotate(216)"/><ellipse cx="0" cy="'+(-r*.65)+'" rx="'+(r*.36)+'" ry="'+(r*.7)+'" fill="'+c.flower2+'" transform="rotate(288)"/><circle r="'+(r*.23)+'" fill="'+c.accent+'"/></g>';
 let bg='',decor='',branches='',canopy='',fx='';
 if(isEpic){
  bg='<rect width="280" height="200" fill="url(#'+back+')"/><path d="M0 145Q64 119 137 145T280 135V200H0Z" fill="#25223e"/><path d="M0 170Q77 145 141 170T280 160V200H0Z" fill="#171d31"/>';
  decor+='<path d="M14 152Q140 20 266 152M24 163Q140 48 256 163" stroke="'+c.accent+'" stroke-width="1.2" fill="none" opacity=".3"/><circle cx="140" cy="92" r="'+(50+stage*3)+'" fill="none" stroke="'+c.accent+'" stroke-width="1" stroke-dasharray="2 8" opacity=".36"/>';
  for(let i=0;i<20;i++){const x=(i*67+id*11)%280,y=(i*31+7)%132;decor+=star(x,y,i%3===0?2.5:1.4);}
 }else{
  bg='<rect width="280" height="200" fill="url(#'+back+')"/><path d="M0 143Q55 119 118 145T280 139V200H0Z" fill="#163c37"/><path d="M0 169Q72 143 140 169T280 160V200H0Z" fill="#102c2d"/>';
  decor+='<circle cx="229" cy="35" r="18" fill="#e7d9ff" opacity=".12"/><circle cx="229" cy="35" r="11" fill="#f4e5ff" opacity=".14"/><path d="M12 158Q140 54 268 158" stroke="#b6a1db" stroke-width="1" fill="none" opacity=".26"/>';
  for(let i=0;i<13;i++){const x=(i*71+id*7)%280,y=(i*29+13)%125;decor+=star(x,y,i%3===0?2.3:1.2);}
 }
 const rootColor=isEpic?'#b8955d':'#8a6c54';
 if(stage===1){
  const seedFill=c.kind==='conifer'?'#47785d':c.kind==='heart'?'#6a8b4c':c.kind==='poppy'?'#8f4934':c.leaf;
  branches='<g filter="url(#'+glow+')"><path d="M140 139C109 128 112 91 143 79C172 91 173 123 140 139Z" fill="url(#'+seedGrad+')" stroke="'+c.accent+'" stroke-width="2.5"/><path d="M139 133Q129 105 151 85" stroke="#fff4cb" stroke-width="2.5" fill="none"/><ellipse cx="130" cy="97" rx="5" ry="10" fill="#fff" opacity=".35"/><path d="M140 140v15" stroke="'+rootColor+'" stroke-width="2"/></g>';
 }else if(stage===2){
  branches='<path d="M140 174Q138 145 141 106" stroke="'+c.trunk+'" stroke-width="5" fill="none" stroke-linecap="round"/>'+leaf(127,133,1.05,-47,c.leaf)+leaf(154,122,1.1,45,c.leaf2);
  if(c.kind==='conifer')branches+='<path d="M141 116l-12-13 13 4 11-14-4 18" fill="'+c.leaf2+'"/>';
 }else{
  const mature=stage>=max,scale=(stage-1)/(max-1);
  const topY=stage===3?91:stage===4?72:stage===5?62:stage===6?51:42;
  branches='<path d="M140 180Q134 145 140 '+topY+'M139 143Q112 121 93 '+(topY+26)+'M141 132Q166 107 188 '+(topY+19)+'M138 157Q111 148 92 137M142 151Q172 140 194 128" stroke="'+c.trunk+'" stroke-width="'+(stage>=max?9:isEpic?7:5.5)+'" fill="none" stroke-linecap="round"/>';
  if(stage>=4){
   if(c.kind==='conifer'){
    for(let i=0;i<6+stage;i++){const yy=topY+12+i*13/(stage>=7?1.3:1),w=13+i*4.1;branches+='<path d="M140 '+yy+'L'+(140-w)+' '+(yy+10)+'H'+(140+w)+'Z" fill="'+(i%2?c.leaf:c.leaf2)+'" stroke="'+c.leaf2+'" stroke-opacity=".45" stroke-width="1"/>';}
   }else if(c.kind==='willow'){
    branches+='<ellipse cx="140" cy="'+(topY+20)+'" rx="'+(22+scale*38)+'" ry="'+(11+scale*20)+'" fill="'+c.leaf+'" opacity=".94"/>';
    for(let i=0;i<12;i++){const x=96+i*8,drop=18+(i%4)*7+scale*12;branches+='<path d="M'+x+' '+(topY+22)+'Q'+(x-7)+' '+(topY+drop+10)+' '+(x-2)+' '+(topY+drop+25)+'" stroke="'+(i%2?c.leaf2:c.leaf)+'" stroke-width="'+(2.8+scale)+'" fill="none" stroke-linecap="round"/>';}
   }else if(c.kind==='fan'){
    for(let i=0;i<13;i++){const x=96+i*7.2,y=topY+18+(i%3)*7;branches+=leaf(x,y,.55,i*10,i%2?c.leaf:c.leaf2);}
   }else if(c.kind==='heart'){
    for(let i=0;i<10;i++){const x=108+(i%4)*18,y=topY+12+Math.floor(i/4)*15;branches+='<path d="M'+x+' '+y+'q-10-10-13 0q-1 9 13 16q14-7 13-16q-3-10-13 0Z" fill="'+(i%2?c.leaf:c.leaf2)+'"/>';}
   }else if(c.kind==='olive'){
    for(let i=0;i<16;i++){const x=99+(i*17)%83,y=topY+8+(i*11)%38;branches+=leaf(x,y,.52,i*23,i%2?c.leaf:c.leaf2);}
   }else{
    const rx=20+scale*36,ry=11+scale*20,cy=topY+19;
    branches+='<ellipse cx="140" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+c.leaf+'" opacity=".94"/>';
    for(let i=0;i<9+Math.round(scale*13);i++){const ang=i*Math.PI*2/(9+Math.round(scale*13)),x=140+Math.cos(ang)*rx*.72,y=cy+Math.sin(ang)*ry*.69,rr=4+scale*5;branches+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(rr*1.2)+'" ry="'+rr+'" fill="'+(i%2?c.leaf2:c.leaf)+'"/>';}
   }
  }
  if(stage>=5&&c.kind!=='conifer'&&c.kind!=='willow'&&c.kind!=='olive'){
   const flowerCount=stage===5?5:stage===6?11:stage===7?18:stage===8?22:27;
   for(let i=0;i<flowerCount;i++){const x=104+(i*29+id*3)%73,y=topY+5+(i*17+id)%43;branches+=flower(x,y,isEpic?4.8:4.1);}
  }
  if(stage>=6&&isEpic){
   for(let i=0;i<8;i++){const x=92+i*13,y=topY+36+(i%3)*8;fx+=star(x,y,2.2);}
   branches+='<path d="M140 184Q113 192 92 188M140 184Q164 194 189 188" stroke="'+rootColor+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
  }
  if(stage>=max){
   if(isEpic){
    fx+='<circle cx="140" cy="'+(topY+18)+'" r="55" fill="none" stroke="'+c.accent+'" stroke-width="1.8" opacity=".75"/><circle cx="140" cy="'+(topY+18)+'" r="62" fill="none" stroke="'+c.glow+'" stroke-width="1" stroke-dasharray="3 6" opacity=".62"/>';
    for(let i=0;i<12;i++){const x=140+Math.cos(i*Math.PI/6)*61,y=topY+18+Math.sin(i*Math.PI/6)*61;fx+=star(x,y,2.5);}
   }else{
    fx+='<path d="M78 65Q140 6 202 65" fill="none" stroke="'+c.accent+'" stroke-width="1.5" opacity=".75"/><circle cx="140" cy="'+(topY+17)+'" r="47" fill="none" stroke="'+c.accent+'" stroke-width="1" stroke-dasharray="2 7" opacity=".5"/>';
   }
  }
 }
 const defs='<defs><linearGradient id="'+back+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+(isEpic?'#19172f':'#161c35')+'"/><stop offset=".55" stop-color="'+(isEpic?'#352447':'#23403b')+'"/><stop offset="1" stop-color="'+(isEpic?'#151c30':'#102a2b')+'"/></linearGradient><linearGradient id="'+seedGrad+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+c.flower2+'"/><stop offset=".5" stop-color="'+c.leaf+'"/><stop offset="1" stop-color="'+c.trunk+'"/></linearGradient><filter id="'+glow+'"><feGaussianBlur stdDeviation="'+(isEpic?3.5:2.2)+'" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
 const overlay=locked?'<rect width="280" height="200" fill="#080d1c" opacity=".68"/><circle cx="140" cy="94" r="23" fill="#172039" stroke="'+c.accent+'" stroke-width="1.8"/><text x="140" y="103" text-anchor="middle" font-size="29" font-weight="900" fill="#fff">?</text>':'';
 const svgClass=isEpic?'tier-tree-epic':'tier-tree-rare';
 return '<svg viewBox="0 0 280 200" class="'+svgClass+' tier-tree-'+id+' stage-'+stage+'" role="img" aria-label="'+esc(s.name)+' · Giai đoạn '+stage+'"><title>'+esc(s.name)+' · '+c.name+' · '+stage+'/'+max+'</title>'+defs+'<g>'+bg+decor+'</g><g filter="url(#'+glow+')">'+branches+'</g><g>'+fx+'</g>'+overlay+'</svg>';
}
function treeArt(s,level,locked){
 if(!s)return '';
 if(s.rarity==='Thường')return commonTreeArt(s,level,locked);
 if(s.rarity==='Đặc biệt')return specialTreeArt(s,level,locked);
 if(s.rarity==='Huyền thoại')return legendaryTreeArt(s,level,locked);
 if(s.rarity==='Hiếm'||s.rarity==='Sử thi')return rareEpicTreeArt(s,level,locked);
 const p=palette(s),r=Math.max(.08,Math.min(1,level/s.stages)),seed=+(s.id.split('-')[1]||1),n=Math.round(3+r*10);let leaves='';
 for(let i=0;i<n;i++){const a=Math.PI*2*i/n+(seed%7)*.15,rx=(s.shape==='willow'?36:s.shape==='conifer'?22:40)*r,ry=(s.shape==='conifer'?52:34)*r,x=110+Math.cos(a)*rx,y=92-62*r+Math.sin(a)*ry;leaves+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(6+4*r)+'" ry="'+(5+3*r)+'" fill="'+(i%2?p[0]:p[1])+'"/>'}
 let b='';for(let i=0;i<5;i++){const side=i%2?-1:1,y=128-i*8,x=110+side*(18+i*5)*r;b+='<path d="M110 160Q'+(110+side*9)+' '+(y+12)+' '+x+' '+y+'" fill="none" stroke="'+p[2]+'" stroke-width="'+Math.max(2,5*r)+'" stroke-linecap="round"/>'}
 const special=s.shape==='conifer'?'<path d="M110 160L110 40 78 105 142 105 83 130 137 130 92 151 128 151Z" fill="'+p[0]+'"/>':s.shape==='bamboo'?'<path d="M99 164Q98 115 101 73M116 164Q117 118 115 80" stroke="'+p[2]+'" stroke-width="6" fill="none"/><path d="M97 112h8M113 123h8M97 88h8" stroke="'+p[2]+'" stroke-width="3"/>':'';
 const bloom=(s.shape==='blossom')&&r>.45?'<g fill="#ffe4f1">'+Array.from({length:Math.min(16,Math.round(r*15))},(_,i)=>'<circle cx="'+(73+(i*23+seed*7)%74)+'" cy="'+(42+(i*13+seed*5)%62)+'" r="3"/>').join('')+'</g>':'';
 return '<svg viewBox="0 0 220 190" role="img" aria-label="'+esc(s.name)+'"><ellipse cx="110" cy="174" rx="70" ry="8" fill="'+p[0]+'" opacity=".18"/><path d="M110 172Q107 138 110 98" stroke="'+p[2]+'" stroke-width="'+(2+10*r)+'" fill="none" stroke-linecap="round"/>'+special+(s.shape==='conifer'||s.shape==='bamboo'?'':b+leaves)+bloom+(locked?'<path d="M0 0h220v190H0z" fill="#101827" opacity=".6"/><text x="110" y="105" text-anchor="middle" font-size="34" fill="#fff">?</text>':'')+'</svg>';
}
function claimTreeCompletion(t,s,quiet){
 if(!t||!s||t.completionRewardClaimed)return 0;
 const reward=Math.max(0,Math.round((Number(s.seedPrice)||0)*2*effectOf(t).multiplier));
 t.completionRewardClaimed=true;
 t.completedAt=now();
 t.completionReward=reward;
 data.coins=(Number(data.coins)||0)+reward;
 if(!quiet)notify('🌳 '+s.name+' đã trưởng thành! Bạn nhận +'+reward.toLocaleString('vi-VN')+' xu (gấp đôi giá cây).');
 return reward;
}
function treeXp(amount){
 const t=data.activeTree,s=t&&tree(t.speciesId);
 if(!s||amount<=0||effectOf(t).id==='dead')return;
 if(effectOf(t).id==='withered')amount*=0.5;
 t.exp=Math.min(s.expTotal,Math.max(0,+t.exp||0)+amount);
 const n=stageFromExp(s,t.exp);
 if(n>t.stage)notify('🌳 '+s.name+' đã phát triển: '+stageNames(s)[n-1]);
 t.stage=n;
 unlock(s,n);
 if(n>=s.stages&&t.exp>=s.expTotal)claimTreeCompletion(t,s,false);
}function activeTree(){
 const t=data.activeTree,s=t&&tree(t.speciesId);
 if(!s)return '<div class="tree-empty"><b>Chưa có cây đang trồng</b><p>Mua hạt giống trong cửa hàng rồi gieo để bắt đầu khu vườn.</p><button class="primary-btn" data-go="shop">Mở cửa hàng</button></div>';
 const effect=effectOf(t),dead=effect.id==='dead',step=s.expTotal/(s.stages-1),n=Math.max(1,t.stage||1),growth=dead?'dormant':n<=1?'seedling':n<s.stages?'growing':'mature',pct=dead?0:(n>=s.stages?100:Math.max(0,Math.min(100,(t.exp-(n-1)*step)/step*100))),value=Math.round((Number(s.seedPrice)||0)*effect.multiplier),bonus=Math.round((Number(s.seedPrice)||0)*2*effect.multiplier);
 return '<section class="active-tree-panel '+rarityFrameClass(s.rarity)+' effect-'+effect.color+'"><div class="active-tree-art" data-stage="'+n+'" data-growth="'+growth+'">'+treeArt(s,n,false)+'</div><div class="active-tree-copy"><span class="rarity-tag">'+s.rarity+'</span>'+effectLabel(t)+'<h3 class="tree-name effect-'+effect.color+'">'+esc(s.name)+'</h3><p>'+ (dead?'☠️ Cây đã chết · không thể phát triển':('Giai đoạn '+n+'/'+s.stages+' · '+stageNames(s)[n-1]))+'</p><div class="tree-progress"><i style="width:'+pct+'%"></i></div><small>'+t.exp+'/'+s.expTotal+' EXP · '+(dead?'Không thể nhận EXP':(n>=s.stages?'Đã trưởng thành':'Cần '+Math.max(0,Math.ceil(n*step-t.exp))+' EXP để lên bậc'))+'</small><small>Giá trị cây: '+value.toLocaleString('vi-VN')+' xu</small><small>Thưởng khi trưởng thành: +'+bonus.toLocaleString('vi-VN')+' xu '+(t.completionRewardClaimed?'· ✓ Đã nhận':'· Chưa nhận')+'</small><small>Gieo: '+dateText(t.plantedAt)+'</small><button class="secondary-btn" data-tree-chop>🪓 Chặt cây & lưu Vườn cây</button></div></section>';
}function knowledgeTreeMarkup(){return '<section class="knowledge-tree panel redesigned-knowledge-tree"><div><div class="eyebrow">YOUR KNOWLEDGE GARDEN</div><h3>Cây Tri Thức</h3><p>EXP học tập nuôi lớn cây qua từng giai đoạn.</p>'+activeTree()+'<div class="tree-links"><button class="text-btn" data-go="garden">Vườn cây →</button><button class="text-btn" data-go="collection">Bộ sưu tập →</button></div></div></section>'}
function chop(){
 const t=data.activeTree,s=t&&tree(t.speciesId);
 if(!s)return;
 if(!confirm('Chặt '+s.name+' và lưu lịch sử vào Vườn cây?'))return;
 data.treeGarden.push({
  id:String(now())+'-'+Math.random(),speciesId:s.id,name:s.name,rarity:s.rarity,
  seedPrice:Number(s.seedPrice)||0,stage:t.stage,exp:t.exp,plantedAt:t.plantedAt,
  harvestedAt:now(),effectId:effectOf(t).id,effectMultiplier:effectOf(t).multiplier,status:effectOf(t).id==='dead'?'dead':'harvested',completionRewardClaimed:!!t.completionRewardClaimed,
  completionReward:Number(t.completionReward)||0,soldAt:null
 });
 data.activeTree=null;
 save();render();notify('Đã lưu cây vào Vườn cây.');
}function plant(id){
 if(data.activeTree){notify('Hãy chặt cây đang trồng trước khi gieo cây mới.');return}
 if(!(data.seedInventory[id]>0))return;
 const s=tree(id);if(!s)return;
 data.seedInventory[id]--;
 const effect=rollTreeEffect();data.activeTree={speciesId:id,exp:0,stage:1,plantedAt:now(),effectId:effect.id,effectMultiplier:effect.multiplier,completionRewardClaimed:false,completionReward:0};
 unlock(s,1);save();render();notify(effect.id==='normal'?'Đã gieo '+s.name+'.':effect.icon+' '+s.name+' nhận hiệu ứng '+effect.name+'!');
}function sellTree(id){
 const t=data.treeGarden.find(x=>String(x.id)===String(id));
 if(!t||t.status==='sold'||t.status==='dead'||t.effectId==='dead'||t.soldAt)return;
 const s=tree(t.speciesId),base=Math.max(0,Math.round(Number(t.seedPrice)||(s&&s.seedPrice)||0));
 if(!base){notify('Không xác định được giá cây này.');return}
 const marketMultiplier=Math.round((1.5+Math.random()*8.5)*100)/100,effect=effectOf(t),multiplier=marketMultiplier*effect.multiplier*effect.saleMultiplier;
 const payout=Math.round(base*multiplier);
 t.seedPrice=base;t.marketSaleMultiplier=marketMultiplier;t.effectMultiplier=effect.multiplier;t.saleMultiplier=multiplier;t.salePrice=payout;t.soldAt=now();t.status='sold';
 data.coins=(Number(data.coins)||0)+payout;
 save();render();
 notify('Đã bán '+(s?.name||t.name)+' với giá ×'+multiplier.toFixed(2)+' = +'+payout.toLocaleString('vi-VN')+' xu.');
}
function gardenPage(){
 const history=data.treeGarden.slice().reverse();
 return pageBanner('Vườn cây','Theo dõi cây đang trồng, lưu lịch sử thu hoạch và bán cây nhận xu.','garden')+
 '<div class="shop-wallet panel"><b>🪙 '+data.coins.toLocaleString('vi-VN')+' xu</b><small>'+history.length+' cây đã thu hoạch · Giá bán ngẫu nhiên ×1,50–×10,00; hiệu ứng cây được tính riêng (Rainbow ×100 giá bán).</small></div>'+
 (data.activeTree?activeTree():'<div class="empty">Chưa có cây đang trồng. Hãy gieo hạt trong Túi đồ.</div>')+
 '<section class="shop-section"><h3>🌳 Lịch sử cây đã thu hoạch ('+history.length+')</h3><div class="tree-card-grid">'+
 (history.map(t=>{
  const s=tree(t.speciesId),base=Math.max(0,Math.round(Number(t.seedPrice)||(s&&s.seedPrice)||0)),effect=effectOf(t),value=Math.round(base*effect.multiplier),sold=t.status==='sold'||!!t.soldAt,dead=t.status==='dead'||effect.id==='dead';const displayStage=s?(Number.isFinite(Number(t.exp))?stageFromExp(s,t.exp):mapLegacyStage(s,t.stage)):Math.max(1,Number(t.stage)||1);
  const sale=sold?'<div class="tree-sale-info tree-sold-tag">✓ Đã bán · hệ số cuối ×'+Number(t.saleMultiplier||0).toFixed(2)+' · Nhận '+Number(t.salePrice||0).toLocaleString('vi-VN')+' xu</div>':(dead?'<div class="tree-sale-info tree-dead-tag">☠️ Cây đã chết · Không thể bán</div>':'<button class="tree-sale-button" data-sell-tree="'+esc(t.id)+'">Bán cây · hệ số thị trường ×1,50–×10,00</button>');
  return '<article class="tree-card panel '+rarityFrameClass(t.rarity||s?.rarity||'Thường')+'"><div class="tree-card-art">'+treeArt(s,displayStage,false)+'</div><h3 class="tree-name effect-'+effect.color+'">'+esc(s?.name||t.name)+'</h3>'+effectLabel(t)+'<span class="rarity-tag">'+esc(t.rarity)+'</span><small>'+displayStage+'/'+(s?.stages||displayStage)+' giai đoạn · '+t.exp+' EXP</small><small>Giá trị cây: '+value.toLocaleString('vi-VN')+' xu</small><small>Gieo '+dateText(t.plantedAt)+' · Chặt '+dateText(t.harvestedAt)+'</small>'+(t.completionRewardClaimed?'<small>Thưởng trưởng thành: +'+Number(t.completionReward||0).toLocaleString('vi-VN')+' xu</small>':'')+sale+'</article>';
 }).join('')||'<p class="empty">Chưa có cây được thu hoạch.</p>')+'</div></section>';
}function collectionPage(){const all=trees(),discovered=all.filter(x=>data.treeCollection[x.id]?.discoveredAt).length,unlocked=all.reduce((n,x)=>n+(data.treeCollection[x.id]?.unlockedStages||[]).length,0),total=all.reduce((n,x)=>n+x.stages,0),s=tree(selectedTree);let detail='';if(s){const r=data.treeCollection[s.id]||{},open=r.unlockedStages||[];detail='<section class="tree-detail panel '+rarityFrameClass(s.rarity)+'"><button class="text-btn" data-tree-close>← Đóng chi tiết</button><div class="tree-detail-hero">'+treeArt(s,open.includes(s.stages)?s.stages:1,!r.discoveredAt)+'<div><span class="rarity-tag">'+s.rarity+'</span><h2>'+esc(s.name)+'</h2><p>'+s.stages+' giai đoạn · '+s.expTotal+' EXP để trưởng thành</p><p>Đã mở '+open.length+'/'+s.stages+' trạng thái.</p></div></div><div class="tree-stage-grid">'+Array.from({length:s.stages},(_,i)=>{const n=i+1,ok=open.includes(n);return '<article class="tree-stage '+rarityFrameClass(s.rarity)+' '+(ok?'unlocked':'locked')+'"><div>'+treeArt(s,ok?n:1,!ok)+'</div><b>Giai đoạn '+n+'</b><small>'+(ok?stageNames(s)[n-1]:'Chưa mở khóa')+'</small></article>'}).join('')+'</div></section>'}const filters=['Tất cả','Thường','Đặc biệt','Hiếm','Sử thi','Huyền thoại'];return pageBanner('Bộ sưu tập cây','70 loài cây · '+total+' trạng thái phát triển · Khám phá từng cấp độ hiếm.','collection')+'<div class="compendium-stats"><div><b>'+discovered+'/70</b><small>Loài đã khám phá</small></div><div><b>'+unlocked+'/'+total+'</b><small>Trạng thái mở khóa</small></div><div><b>'+Math.floor(unlocked/Math.max(1,total)*100)+'%</b><small>Hoàn thành</small></div></div>'+detail+'<div class="tree-filter-row">'+filters.map(x=>'<button class="filter-chip '+(filter===x?'active':'')+'" data-tree-filter="'+x+'">'+x+'</button>').join('')+'</div><div class="tree-card-grid">'+all.filter(x=>filter==='Tất cả'||x.rarity===filter).map(x=>{const r=data.treeCollection[x.id]||{},seen=!!r.discoveredAt;return '<button class="tree-card panel '+rarityFrameClass(x.rarity)+' '+(seen?'':'tree-locked')+'" data-tree-details="'+x.id+'"><div class="tree-card-art">'+treeArt(x,seen?x.stages:1,!seen)+'</div><h3>'+(seen?esc(x.name):'???')+'</h3><span class="rarity-tag">'+x.rarity+'</span><small>'+(r.unlockedStages||[]).length+'/'+x.stages+' trạng thái</small></button>'}).join('')+'</div><section class="achievement-panel panel"><h3>🏆 Thành tựu</h3><div class="achievement-grid"><span>'+(discovered>=10?'✓':'○')+' Khám phá 10 loài</span><span>'+(data.treeGarden.length>=10?'✓':'○')+' Chặt 10 cây</span><span>'+(all.filter(x=>x.rarity==='Hiếm'&&data.treeCollection[x.id]?.unlockedStages?.length===x.stages).length===17?'✓':'○')+' Hoàn thành cây Hiếm</span><span>'+(all.filter(x=>x.rarity==='Sử thi'&&data.treeCollection[x.id]?.unlockedStages?.length===x.stages).length===12?'✓':'○')+' Hoàn thành cây Sử thi</span><span>'+(all.filter(x=>x.rarity==='Huyền thoại'&&data.treeCollection[x.id]?.unlockedStages?.length===x.stages).length===6?'✓':'○')+' Thu thập Huyền thoại</span><span>'+(unlocked===total?'✓':'○')+' Hoàn thành 100%</span></div></section>'}
function bank(){const seen=new Set(),out=[];for(const c of data.cards){const q=String(c.question||'').trim(),a=String(c.answer||'').trim(),key=q.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim();if(q&&a&&key&&!seen.has(key)){seen.add(key);out.push(c)}}return out}
function arenaPool(){const api=window.ReMindArenaQuestionPool;return api?.normalizePool?api.normalizePool(data.arenaQuestionPool).questions:[]}
function buildArenaQuestion(item){if(Array.isArray(item?.choices)&&item.choices.length>=2)return{cardId:item.id,question:item.question,answer:item.answer,choices:shuffle([...item.choices]),helpUsed:false};return buildQuestion(item)}
function offers(force,persist=true){if(!Array.isArray(data.seedShop.offers))data.seedShop.offers=[];if(!force&&data.seedShop.offers.length===3)return;const result=[],weights={'Thường':50,'Đặc biệt':25,'Hiếm':15,'Sử thi':8,'Huyền thoại':2};while(result.length<3){const pool=trees().filter(t=>!result.includes(t.id));if(!pool.length)break;const rarityList=Object.keys(weights).filter(r=>pool.some(t=>t.rarity===r)),total=rarityList.reduce((n,r)=>n+weights[r],0);let roll=Math.random()*total,rarity=rarityList[0];for(const r of rarityList){roll-=weights[r];if(roll<=0){rarity=r;break}}const group=pool.filter(t=>t.rarity===rarity),s=group[Math.floor(Math.random()*group.length)];result.push(s.id);discover(s.id)}data.seedShop.offers=result;if(force)data.seedShop.lastRefreshCount=Math.floor(data.seedShop.totalUniqueQuestions/100);if(persist)save()}
function onQuestionAnswered(c,persist=true){if(!c||!String(c.question||'').trim())return;const key=String(c.question).normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim();if(!key||data.seedShop.seenQuestionKeys.includes(key))return;data.seedShop.seenQuestionKeys.push(key);data.seedShop.totalUniqueQuestions++;if(Math.floor(data.seedShop.totalUniqueQuestions/100)>(data.seedShop.lastRefreshCount||0)){offers(true,persist);notify('🌱 Đủ 100 câu hỏi khác nhau. Quầy hạt giống được làm mới!')}else if(persist)save()}
function supportedDailyMissions(){
 return missions().filter(item=>item&&Number.isInteger(Number(item.id))&&Number(item.target)>0&&['questions','cards'].includes(item.kind));
}
function ensureDaily(){
 if(!data.dailyMissions||typeof data.dailyMissions!=='object')data.dailyMissions={};
 if(!Array.isArray(data.dailyMissions.ids))data.dailyMissions.ids=[];
 if(!Array.isArray(data.dailyMissions.claimed))data.dailyMissions.claimed=[];
 if(!Array.isArray(data.dailyMissions.manualDone))data.dailyMissions.manualDone=[];
 const sameDay=data.dailyMissions.date===todayKey();
 const selected=data.dailyMissions.ids.map(mission).filter(item=>item&&['questions','cards'].includes(item.kind));
 if(sameDay&&selected.length===3&&data.dailyMissions.ids.length===3)return;
 const pool=supportedDailyMissions();
 const questionPool=shuffle(pool.filter(item=>item.kind==='questions'));
 const cardPool=shuffle(pool.filter(item=>item.kind==='cards'));
 const chosen=[];
 if(questionPool.length)chosen.push(questionPool.pop());
 if(cardPool.length)chosen.push(cardPool.pop());
 const rest=shuffle(pool.filter(item=>!chosen.some(chosenItem=>chosenItem.id===item.id)));
 while(chosen.length<3&&rest.length)chosen.push(rest.pop());
 const ids=chosen.map(item=>item.id);
 const previousClaimed=sameDay?data.dailyMissions.claimed:[];
 data.dailyMissions={date:todayKey(),ids,claimed:ids.filter(id=>previousClaimed.includes(id)),manualDone:[]};
 save();
}
function missionPresentation(m){
 const target=Math.max(1,Math.floor(Number(m.target)||1));
 const isQuestions=m.kind==='questions';
 return {...m,target,name:isQuestions?'Ôn tập '+target+' câu':'Tạo '+target+' flashcard',description:isQuestions?'Hoàn thành '+target+' lượt trả lời được ReMind ghi nhận trong ngày hôm nay.':'Tạo và lưu '+target+' flashcard hợp lệ trong ngày hôm nay.',deadline:'Trong ngày',difficulty:target>=25?'Khó':target>=10?'Trung bình':'Dễ'};
}
function missionProgress(m){
 if(!m||!['questions','cards'].includes(m.kind))return 0;
 const start=dayStart(),end=start+86400000;
 if(m.kind==='questions')return Math.min(m.target,data.logs.filter(log=>(Number(log.reviewedAt)||0)>=start&&(Number(log.reviewedAt)||0)<end&&log.cardId&&Number(log.durationMs)>=0).length);
 return Math.min(m.target,data.cards.filter(card=>(Number(card.createdAt)||0)>=start&&(Number(card.createdAt)||0)<end&&String(card.question||'').trim()&&String(card.answer||'').trim()).length);
}
function missionReady(m){return !!m&&['questions','cards'].includes(m.kind)&&missionProgress(m)>=Math.max(1,Number(m.target)||1)}
function dailyMissionsMarkup(){
 ensureDaily();
 const selected=data.dailyMissions.ids.map(mission).filter(Boolean).map(missionPresentation);
 const claimed=data.dailyMissions.claimed.filter(id=>data.dailyMissions.ids.includes(id)).length;
 return '<section class="daily-missions panel"><div class="section-head"><div><div class="eyebrow">DAILY QUESTS · VERIFIED</div><h3>🎯 Nhiệm vụ hôm nay</h3><p>Tiến độ được tự động ghi nhận từ lượt ôn tập và flashcard đã lưu. Không thể tự đánh dấu hoàn thành.</p></div><span class="pill">'+claimed+'/3 đã nhận</span></div><div class="mission-grid">'+selected.map(m=>{const p=missionProgress(m),done=data.dailyMissions.claimed.includes(m.id),ready=missionReady(m),percent=Math.min(100,p/Math.max(1,m.target)*100);return '<article class="mission-card '+(done?'mission-claimed':'')+(ready&&!done?' mission-ready':'')+'"><div class="mission-meta"><span class="difficulty-tag">'+esc(m.difficulty)+'</span><small>Trong ngày</small></div><h4>'+esc(m.name)+'</h4><p>'+esc(m.description)+'</p><div class="mission-progress"><div><i style="width:'+percent+'%"></i></div><small>'+p+'/'+m.target+'</small></div><div class="mission-reward">+'+m.xp+' EXP · +'+m.coins+' xu</div>'+(done?'<span class="mission-done">✓ Đã nhận thưởng</span>':ready?'<button class="primary-btn" data-claim-mission="'+m.id+'">Nhận thưởng</button>':'<span class="mission-pending">Còn '+Math.max(0,m.target-p)+' '+(m.kind==='questions'?'lượt ôn tập':'flashcard')+' để mở khóa thưởng</span>')+'</article>'}).join('')+'</div></section>';
}
function claimMission(id){
 ensureDaily();
 const numericId=Number(id),m=mission(numericId);
 if(!m||!data.dailyMissions.ids.includes(numericId)||data.dailyMissions.claimed.includes(numericId))return;
 // Recalculate from persisted events at click time; never trust rendered button state.
 if(!missionReady(m)){notify('Chưa đạt đủ chỉ tiêu nhiệm vụ. Phần thưởng vẫn đang khóa.');render();return;}
 data.dailyMissions.claimed.push(numericId);
 data.xp=(Number(data.xp)||0)+Math.max(0,Number(m.xp)||0);
 data.profile=data.profile&&typeof data.profile==='object'?data.profile:{};
 data.profile.xp=data.xp;data.profile.level=Math.max(1,Math.floor(data.xp/100)+1);
 data.coins=(Number(data.coins)||0)+Math.max(0,Number(m.coins)||0);
 treeXp(Math.max(0,Number(m.xp)||0));
 save();render();notify('Nhiệm vụ hoàn thành! Nhận +'+m.xp+' EXP và +'+m.coins+' xu.');
}
function buyItem(id){const cost=price(id);if(data.coins<cost){notify('Không đủ xu để mua vật phẩm.');return}if(String(id).startsWith('seed:')){const sid=String(id).slice(5);if(!tree(sid))return;data.seedInventory[sid]=(Number(data.seedInventory[sid])||0)+1;discover(sid)}else{if(!(id in data.inventory))return;data.inventory[id]=(Number(data.inventory[id])||0)+1}data.coins-=cost;save();render();notify('Đã mua vật phẩm.')}
function buySpiritRelic(id){
 const item=SPIRIT_RELICS.find(entry=>entry.id===id),f=data.fireSpirit;
 if(!item||!f)return;
 f.inventory=f.inventory&&typeof f.inventory==='object'?f.inventory:{};
 if((Number(f.coins)||0)<item.price){notify('Không đủ Flame Coin để mua vật phẩm.');return;}
 f.coins-=item.price;f.inventory[id]=(Number(f.inventory[id])||0)+1;
 save();render();notify('Đã mua '+item.name+'.');
}
function useSpiritRelic(id){
 const item=SPIRIT_RELICS.find(entry=>entry.id===id),f=data.fireSpirit;
 if(!item||!f)return;
 f.inventory=f.inventory&&typeof f.inventory==='object'?f.inventory:{};
 if((Number(f.inventory[id])||0)<1){notify('Bạn chưa sở hữu vật phẩm này.');return;}
 if(id==='reviveHeart'&&(!Array.isArray(f.memorials)||!(window.ReMindSpiritUtils?window.ReMindSpiritUtils.pendingMemorials(f).length:f.memorials.some(x=>!x.revivedAt&&x.status!=='revived')))){notify('Trái tim lửa chỉ dùng được khi có linh thú đang chờ hồi sinh.');return;}
 f.inventory[id]--;
 if(id==='fireCharm'){
  f.protectedNext=true;
 }else if(id==='phoenixFeather'){
  f.xpBoostNext=true;
 }else if(id==='reviveHeart'){
  const helper=window.ReMindSpiritUtils;const last=helper?helper.reviveLatest(f,now()):f.memorials.find(x=>!x.revivedAt&&x.status!=='revived');if(!last){f.inventory[id]++;notify('Không tìm thấy linh thú cần hồi sinh.');return;}if(!helper){last.status='revived';last.revivedAt=now();f.pet=Object.assign({},f.pet||{},{name:last.name||f.pet?.name||'Đốm lửa',species:last.species||f.pet?.species||'Mèo lửa'});f.streak=0;f.dailyProgress={date:'',questions:0,seconds:0};f.lastGoalDate='';}
 }
 save();render();notify('Đã sử dụng '+item.name+'.');
}
function spiritRelicCard(item){
 const f=data.fireSpirit||{},owned=Number(f.inventory?.[item.id])||0;
 return '<article class="shop-item panel premium-item shop-spirit-relic relic-'+item.id+'"><div class="shop-item-top"><span class="shop-kind">FIRE SPIRIT · DI VẬT</span><span class="shop-owned-count">Đang có '+owned+'</span></div><div class="item-illustration spirit-relic-art"><img src="'+(window.ReMindAssets?window.ReMindAssets.resolve('item.'+item.id):'./assets/items/'+item.asset)+'" alt="'+esc(item.name)+'" loading="lazy" decoding="async"></div><h3>'+esc(item.name)+'</h3><p>'+esc(item.desc)+'</p><div class="spirit-relic-effect">'+(item.id==='fireCharm'?'🛡 Bảo vệ 1 ngày':item.id==='phoenixFeather'?'🔥 x2 XP mục tiêu kế tiếp':'❤️ Hồi sinh linh vật')+'</div><div class="shop-price-row"><small>Giá vật phẩm</small><b>'+item.price+' <small>Flame Coin</small></b></div><button class="primary-btn shop-buy-btn" data-buy-spirit="'+item.id+'" '+((Number(f.coins)||0)<item.price?'disabled':'')+'>Mua vật phẩm</button></article>';
}
function shopCard(id,name,desc,iconId){
 const seed=String(id).startsWith('seed:'),plant=seed?tree(String(id).slice(5)):null,owned=seed?(data.seedInventory[String(id).slice(5)]||0):(data.inventory[id]||0);
 const category=seed?'HẠT GIỐNG':(ITEMS.some(x=>x.id===id)?'REMIND ARENA':'STUDY BOOSTS'),art=plant?treeArt(plant,1,false):icon(iconId),tier=plant?rarityFrameClass(plant.rarity):'',cost=price(id);
 return '<article class="shop-item shop-vuon-item panel premium-item '+(seed?'shop-seed-offer':'shop-tool-offer')+' '+tier+'"><div class="shop-item-top"><span class="shop-kind">'+category+'</span><span class="shop-owned-count">Đang có '+owned+'</span></div><div class="item-illustration">'+art+'</div><h3>'+esc(name)+'</h3><p>'+esc(desc)+'</p><div class="shop-price-row"><small>Giá gốc '+basePrice(id).toLocaleString('vi-VN')+' xu</small><b>'+cost.toLocaleString('vi-VN')+' <small>xu</small></b></div><button class="primary-btn shop-buy-btn" data-buy="'+esc(id)+'" '+(Number(data.coins)<cost?'disabled aria-disabled="true"':'')+'><span>Mua vật phẩm</span><b>'+cost.toLocaleString('vi-VN')+' xu</b></button></article>';
}
function shopPage(){
 offers(false);const seeds=data.seedShop.offers.map(tree).filter(Boolean);
 const boosters=[['doubleGold','Nhân đôi xu','Nhân đôi xu ở phiên ôn tập tiếp theo.','gold'],['xp15','Thuốc XP 1,5×','Tăng XP mỗi câu đúng.','potion'],['xp3','Thuốc XP 3×','Nhân ba XP mỗi câu đúng.','boost'],['streakShield','Khiên streak','Bảo vệ một ngày lỡ nhịp học.','shield']];
 const ownedSeeds=Object.values(data.seedInventory).reduce((a,n)=>a+Math.max(0,Number(n)||0),0),ownedItems=Object.values(data.inventory).reduce((a,n)=>a+Math.max(0,Number(n)||0),0);
 const tabs=[['seeds','Hạt giống','✧'],['arena','REMIND ARENA','⚔'],['study','STUDY BOOSTS','✦'],['spirit','Linh thú','🔥']];
 const nav=tabs.map(([id,label,mark])=>'<button class="fire-shop-tab '+(activeStoreTab===id?'active':'')+'" role="tab" aria-selected="'+(activeStoreTab===id?'true':'false')+'" data-shop-tab="'+id+'"><span>'+mark+'</span>'+label+'</button>').join('');
 const hidden=id=>activeStoreTab===id?'':' hidden',head=(n,k,t,d,tag)=>'<div class="fire-shop-section-heading"><div><span>'+n+' · '+k+'</span><h3>'+t+'</h3><p>'+d+'</p></div><b class="fire-shop-section-tag">'+tag+'</b></div>';
 return '<main class="shop-vuon-lua"><section class="fire-shop-hero"><div class="fire-shop-hero-copy"><span class="fire-shop-kicker">REMIND · VƯỜN LỬA</span><h2>Cửa hàng</h2><p>Trao đổi xu học tập để nhận những báu vật đồng hành cùng hành trình của bạn.</p><div class="fire-shop-hero-meta"><span>✦ HỌC TẬP · KHÁM PHÁ · TRƯỞNG THÀNH</span><span>FANTASY REALM / VƯỜN LỬA</span></div></div><div class="fire-shop-wallet"><span class="fire-wallet-flame">✦</span><div><small>SỐ DƯ HIỆN TẠI</small><b>'+Number(data.coins||0).toLocaleString('vi-VN')+'</b><span>REWARD COINS</span></div></div><img class="fire-shop-mascot" src="./assets/shops/vuon-lua-banner.svg" alt="Linh thú Vườn Lửa"></section>'+
 '<section class="fire-shop-overview"><div><span class="fire-shop-overview-icon">✧</span><div><b>Kho báu Vườn Lửa</b><small>'+ownedSeeds+' hạt giống · '+ownedItems+' vật phẩm đang sở hữu</small></div></div><div class="fire-shop-price-note"><small>HỆ SỐ GIÁ HIỆN TẠI</small><b>×'+factor()+'</b><span>Giữ nguyên cơ chế giá động hiện tại</span></div></section>'+
 '<nav class="fire-shop-tabs" role="tablist" aria-label="Danh mục cửa hàng">'+nav+'</nav>'+
 '<section class="fire-shop-panel" role="tabpanel" data-shop-panel="seeds"'+hidden('seeds')+'>'+head('01','KNOWLEDGE GARDEN','Hạt giống tri thức','Chọn loài cây để nuôi lớn bằng EXP học tập.',(data.seedShop.totalUniqueQuestions%100)+'/100 câu để làm mới')+'<div class="shop-grid shop-grid-seeds">'+seeds.map(x=>shopCard('seed:'+x.id,x.name,x.rarity+' · '+x.stages+' giai đoạn · '+x.expTotal+' EXP','seed')).join('')+'</div>'+treeEffectOdds()+'</section>'+
 '<section class="fire-shop-panel" role="tabpanel" data-shop-panel="arena"'+hidden('arena')+'>'+head('02','REMIND ARENA','Trang bị Challenge','Sáu trang bị hiện có để chuẩn bị trước khi vào thử thách.','DÙNG TRONG CHALLENGE')+'<div class="shop-grid shop-grid-tools">'+ITEMS.map(x=>shopCard(x.id,x.name,x.desc,x.icon)).join('')+'</div></section>'+
 '<section class="fire-shop-panel" role="tabpanel" data-shop-panel="study"'+hidden('study')+'>'+head('03','STUDY BOOSTS','Vật phẩm học tập','Các vật phẩm tăng hiệu quả phiên ôn tập hiện có.','TỰ KÍCH HOẠT THEO PHIÊN')+'<div class="shop-grid shop-grid-tools">'+boosters.map(x=>shopCard(x[0],x[1],x[2],x[3])).join('')+'</div></section>'+
 '<section class="fire-shop-panel" role="tabpanel" data-shop-panel="spirit"'+hidden('spirit')+'>'+head('04','FIRE SPIRIT RELICS','Di vật linh thú','Ba di vật hiện có, dùng Flame Coin riêng của linh thú.','🔥 '+(Number(data.fireSpirit?.coins)||0)+' FLAME COIN')+'<div class="shop-grid shop-grid-tools">'+SPIRIT_RELICS.map(spiritRelicCard).join('')+'</div></section></main>';
}
function equipmentInventoryMarkup(){
 const equipment=window.ReMindEquipment;
 if(!equipment)return '';
 const catalog=Array.isArray(data.equipmentCatalog)?data.equipmentCatalog:[];
 const owned=data.equipmentInventory&&typeof data.equipmentInventory==='object'?data.equipmentInventory:{};
 const state=data.equipment||equipment.createState();
 const loadout=equipment.getLoadoutView(state,catalog,owned);
 const entries=equipment.getInventoryView(catalog,owned,state);
 const bonuses=equipment.getBonuses(state,catalog);
 const slotNames={weapon:'Vũ khí',armor:'Giáp',charm:'Bùa hộ mệnh',companion:'Linh thú'};
 const statNames={attack:'Tấn công',defense:'Phòng thủ',critical:'Chí mạng',fire:'Sát thương lửa',hp:'Sinh lực'};
 const equipped=loadout.map(section=>'<div class="equipment-slot-card"><div><small>'+slotNames[section.slot]+'</small><b>'+(section.equipped?esc(section.equipped.name):'Chưa trang bị')+'</b></div>'+(section.equipped?'<button class="secondary-btn" data-unequip-slot="'+section.slot+'">Tháo</button>':'<span class="equipment-slot-empty">Trống</span>')+'</div>').join('');
 const cards=entries.map(item=>'<article class="inventory-item panel equipment-item-card"><div class="inventory-card-top"><span class="inventory-type">'+(slotNames[item.slot]||'VẬT PHẨM CŨ')+'</span><span class="inventory-quantity">×'+item.quantity+'</span></div><div class="equipment-item-glyph">'+(item.slot==='weapon'?'⚔':item.slot==='armor'?'🛡':item.slot==='charm'?'🔮':'🔥')+'</div><h3>'+esc(item.name)+'</h3><span class="rarity-tag">'+esc(item.rarity||'Chưa phân loại')+'</span><p>'+esc(item.description||'')+'</p>'+(item.orphaned?'<small class="inventory-usage-note">Vật phẩm chưa có trong danh mục hiện tại, dữ liệu vẫn được giữ nguyên.</small>':item.equipped?'<button class="secondary-btn" disabled>Đang trang bị</button>':'<button class="primary-btn" data-equip-item="'+esc(item.id)+'">Trang bị</button>')+'</article>').join('');
 const statMarkup=Object.entries(bonuses.totals).map(([key,value])=>'<span><small>'+esc(statNames[key]||key)+'</small><b>'+(Number(value)>0?'+':'')+Number(value).toLocaleString('vi-VN')+'</b></span>').join('');
 return '<section class="shop-section equipment-inventory-section"><div class="shop-section-heading"><div><span class="shop-section-kicker">05 · EQUIPMENT LOADOUT</span><h3>Trang bị chiến đấu</h3><p>Quản lý bốn ô trang bị. Chỉ vật phẩm đã sở hữu mới có thể trang bị.</p></div><span class="shop-section-badge">'+entries.filter(item=>!item.orphaned).reduce((sum,item)=>sum+item.quantity,0)+' vật phẩm</span></div><div class="equipment-loadout-grid">'+equipped+'</div><div class="equipment-bonus-row">'+(statMarkup||'<small>Chưa có chỉ số cộng thêm.</small>')+'</div><div class="inventory-grid">'+(cards||(catalog.length?'<div class="inventory-empty"><b>Chưa sở hữu trang bị</b><small>Vật phẩm sẽ xuất hiện tại đây khi được thêm vào túi đồ.</small></div>':'<div class="inventory-empty"><b>Danh mục trang bị chưa được cấu hình</b><small>Hệ thống đang giữ nguyên dữ liệu và chưa tự tạo vật phẩm, chỉ số hay phần thưởng.</small></div>'))+'</div></section>';
}
function inventoryPage(){
 const old=[['doubleGold','Nhân đôi xu','gold','Tự kích hoạt ở phiên ôn tập tiếp theo.'],['xp15','Thuốc XP 1,5×','potion','Tăng XP cho câu trả lời đúng.'],['xp3','Thuốc XP 3×','boost','Ưu tiên kích hoạt trước thuốc XP 1,5×.'],['streakShield','Khiên streak','shield','Bảo vệ một ngày gián đoạn chuỗi học.']];
 const seeds=Object.keys(data.seedInventory).filter(id=>Number(data.seedInventory[id])>0).map(tree).filter(Boolean),challengeItems=ITEMS.filter(x=>Number(data.inventory[x.id])>0),studyItems=old.filter(x=>Number(data.inventory[x[0]])>0);
  const spiritCount=SPIRIT_RELICS.reduce((sum,item)=>sum+(Number(data.fireSpirit?.inventory?.[item.id])||0),0);
 const seedCount=seeds.reduce((sum,s)=>sum+(Number(data.seedInventory[s.id])||0),0),challengeCount=challengeItems.reduce((sum,x)=>sum+(Number(data.inventory[x.id])||0),0),studyCount=studyItems.reduce((sum,x)=>sum+(Number(data.inventory[x[0]])||0),0);
 const seedCards=seeds.map(s=>'<article class="inventory-item panel inventory-seed-card '+rarityFrameClass(s.rarity)+'"><div class="inventory-card-top"><span class="inventory-type">HẠT GIỐNG</span><span class="inventory-quantity">×'+data.seedInventory[s.id]+'</span></div><div class="item-illustration inventory-seed-art">'+treeArt(s,1,false)+'</div><h3>'+esc(s.name)+'</h3><span class="rarity-tag">'+s.rarity+'</span><p>'+s.stages+' giai đoạn · '+s.expTotal+' EXP để trưởng thành</p><button class="primary-btn inventory-plant-btn" data-plant-seed="'+s.id+'" '+(data.activeTree?'disabled':'')+'>🌱 Gieo trồng</button></article>').join('');
 const challengeCards=challengeItems.map(x=>'<article class="inventory-item panel inventory-tool-card"><div class="inventory-card-top"><span class="inventory-type">CHALLENGE</span><span class="inventory-quantity">×'+data.inventory[x.id]+'</span></div><div class="item-illustration">'+icon(x.icon)+'</div><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p><small class="inventory-usage-note">Trang bị khi chọn lượt Challenge Mode.</small></article>').join('');
 const studyCards=studyItems.map(x=>'<article class="inventory-item panel inventory-tool-card inventory-study-card"><div class="inventory-card-top"><span class="inventory-type">HỌC TẬP</span><span class="inventory-quantity">×'+data.inventory[x[0]]+'</span></div><div class="item-illustration">'+icon(x[2])+'</div><h3>'+esc(x[1])+'</h3><p>'+esc(x[3])+'</p><small class="inventory-usage-note">Tự kích hoạt trong phiên ôn tập.</small></article>').join('');
  const spiritCards=SPIRIT_RELICS.filter(item=>(Number(data.fireSpirit?.inventory?.[item.id])||0)>0).map(item=>'<article class="inventory-item panel inventory-tool-card spirit-inventory-card"><div class="inventory-card-top"><span class="inventory-type">FIRE SPIRIT</span><span class="inventory-quantity">×'+data.fireSpirit.inventory[item.id]+'</span></div><div class="item-illustration spirit-relic-art"><img src="'+(window.ReMindAssets?window.ReMindAssets.resolve('item.'+item.id):'./assets/items/'+item.asset)+'" alt="'+esc(item.name)+'" loading="lazy" decoding="async"></div><h3>'+esc(item.name)+'</h3><p>'+esc(item.desc)+'</p><button class="primary-btn" data-use-spirit-item="'+item.id+'" '+(item.id==='reviveHeart'&&!(window.ReMindSpiritUtils?window.ReMindSpiritUtils.pendingMemorials(data.fireSpirit).length:data.fireSpirit.memorials.some(x=>!x.revivedAt&&x.status!=='revived'))?'disabled':'')+'>Sử dụng</button></article>').join('');
 const empty=(title)=>'<div class="inventory-empty"><span>◇</span><b>'+title+'</b><small>Vật phẩm sẽ xuất hiện tại đây sau khi mua ở Cửa hàng.</small></div>';
 return pageBanner('Túi đồ','Quản lý tài nguyên, hạt giống và trang bị đã sở hữu.','inventory')+
 equipmentInventoryMarkup()+
 '<section class="inventory-overview"><div class="inventory-wallet panel"><div><span class="wallet-icon">🪙</span><small>SỐ DƯ</small></div><b>'+data.coins.toLocaleString('vi-VN')+' xu</b><span>'+data.xp.toLocaleString('vi-VN')+' EXP tích lũy</span><small>🔥 '+(Number(data.fireSpirit?.coins)||0)+' Flame Coin</small></div><div class="inventory-count-grid"><div class="inventory-count-card"><span>🌱</span><b>'+seedCount+'</b><small>Hạt giống</small></div><div class="inventory-count-card"><span>⚔</span><b>'+challengeCount+'</b><small>Trang bị Challenge</small></div><div class="inventory-count-card"><span>✦</span><b>'+studyCount+'</b><small>Vật phẩm học tập</small></div><div class="inventory-count-card"><span>🔥</span><b>'+spiritCount+'</b><small>Di vật Fire Spirit</small></div></div></section>'+
 '<section class="shop-section inventory-category-seeds"><div class="shop-section-heading"><div><span class="shop-section-kicker">01 · KNOWLEDGE GARDEN</span><h3>Hạt giống</h3><p>Gieo một loài cây mới vào Vườn cây của bạn.</p></div><span class="shop-section-badge">'+seedCount+' hạt</span></div><div class="inventory-grid">'+(seedCards||empty('Chưa có hạt giống'))+'</div></section>'+
 '<section class="shop-section inventory-category-challenge"><div class="shop-section-heading"><div><span class="shop-section-kicker">02 · REMIND ARENA</span><h3>Trang bị Challenge</h3><p>Chọn số lượng muốn mang theo trước khi bắt đầu thử thách.</p></div><span class="shop-section-badge">'+challengeCount+' vật phẩm</span></div><div class="inventory-grid">'+(challengeCards||empty('Chưa có trang bị Challenge'))+'</div></section>'+
 '<section class="shop-section inventory-category-study"><div class="shop-section-heading"><div><span class="shop-section-kicker">03 · STUDY BOOSTS</span><h3>Vật phẩm học tập</h3><p>Các hiệu ứng hỗ trợ được kích hoạt tự động trong phiên ôn.</p></div><span class="shop-section-badge">'+studyCount+' vật phẩm</span></div><div class="inventory-grid">'+(studyCards||empty('Chưa có vật phẩm học tập'))+'</div></section>'+
  '<section class="shop-section inventory-category-spirit"><div class="shop-section-heading"><div><span class="shop-section-kicker">04 · FIRE SPIRIT RELICS</span><h3>Di vật Fire Spirit</h3><p>Chọn Sử dụng để kích hoạt hiệu ứng. Trái tim lửa cần có linh vật trong bia tưởng niệm.</p></div><span class="shop-section-badge">'+spiritCount+' vật phẩm · '+(Number(data.fireSpirit?.coins)||0)+' Flame Coin</span></div><div class="inventory-grid">'+(spiritCards||empty('Chưa có di vật Fire Spirit'))+'</div></section>';
}
function buildQuestion(c){const answer=String(c?.answer||'').trim(),auth=Array.isArray(c?.choices)?c.choices.map(String).filter(Boolean):[];let choices=[];if(auth.length>=2&&auth.some(x=>normalizeAnswer(x)===normalizeAnswer(answer)))choices=shuffle([...new Set(auth)]).slice(0,4);else{const distractors=[...new Set(bank().filter(x=>x.id!==c.id).map(x=>String(x.answer||'').trim()).filter(x=>x&&normalizeAnswer(x)!==normalizeAnswer(answer)))];choices=shuffle([answer,...shuffle(distractors).slice(0,3)]);if(choices.length<2)choices=[answer,answer+' (đáp án không chính xác)']}return{cardId:c.id,question:String(c.question||''),answer,choices:shuffle(choices),helpUsed:false}}
function challengePage(){
 const n=bank().length,arenaCount=arenaPool().length,s=data.challengeState,a=data.arenaState;
 if(a?.status==='running')return arenaPlayMarkup();
 if(a?.status==='paused')return arenaPausedMarkup();
 if(a?.status==='wave-cleared'||a?.status==='defeated'||a?.status==='questions-exhausted')return arenaResultMarkup();
 if(s?.status==='running'){if(now()>=s.endsAt)finish(false,'Hết thời gian');else return playMarkup()}
 if(s&&s.status!=='running')return resultMarkup();
 const enough=n>=300,load=data.challengePrefs.loadout||{},history=data.challengeHistory.slice(-10).reverse();
 const pure=history.filter(x=>x.pureSkill===true||x.hasUsedItems===false),assisted=history.filter(x=>x.hasUsedItems===true),legacy=history.filter(x=>x.pureSkill===undefined&&x.hasUsedItems===undefined);
 const rows=(items,kind)=>items.map(x=>'<div class="history-row"><b>'+esc(x.modeName)+'</b><span>'+x.points+'/'+x.total+' điểm</span><small>'+(x.success?'Hoàn thành':'Thất bại')+' · '+x.xp+' EXP · '+x.coins+' xu</small><i class="challenge-skill-label '+kind+'">'+(kind==='pure'?'Thuần kỹ năng':kind==='assisted'?'Có dùng trợ giúp':'Chưa phân loại')+'</i></div>').join('');
 return '<div class="challenge-page"><div class="challenge-intro"><span class="challenge-eyebrow">REMIND ARENA · TEST YOUR LIMIT</span><h2>CHALLENGE MODE</h2><p>Chỉ có câu hỏi, thời gian và giới hạn sai. Không lật Flashcard.</p><div class="challenge-bank-status '+(enough?'unlocked':'locked')+'"><b>'+n+'/300 câu hỏi hợp lệ</b><span>'+(enough?'Đã mở khóa':'Chưa đủ điều kiện')+'</span></div></div>'+(enough?'':'<div class="challenge-lock-note">Chưa đủ điều kiện tham gia thử thách! Kho flashcard hiện tại chưa đạt 300 câu hỏi hợp lệ. Hãy bổ sung thêm câu hỏi để mở khóa Challenge Mode. Số câu hiện có: '+n+'/300.</div>')+
 '<section class="arena-entry panel"><div class="arena-entry-art"><span class="arena-entry-rune">✦</span><div class="arena-entry-orb">⚔</div></div><div class="arena-entry-copy"><span class="challenge-eyebrow">ENDLESS SURVIVAL · V4</span><h3>Đấu trường Linh Hỏa</h3><p>Chiến đấu với quái vật và Boss bằng kho câu hỏi Arena do bạn tải lên, độc lập với flashcard. Mỗi câu đúng gây sát thương, mỗi câu sai khiến quái phản công. Tiến qua từng đợt và tích lũy phần thưởng.</p><small>'+arenaCount+' câu hợp lệ trong kho Arena · cần tối thiểu 10 câu để vào trận · tối đa 5 kẻ địch mỗi đợt, Boss ở cuối đợt</small><label class="arena-question-import">Tải kho câu hỏi riêng (JSON/CSV)<input type="file" accept=".json,.csv,application/json,text/csv" data-arena-import><small>CSV: question, choice1, choice2, choice3, choice4, answer. JSON: mảng câu hỏi có question, choices, answer.</small></label></div><button class="arena-start-btn" data-arena-start '+(arenaCount>=10?'':'disabled')+'>VÀO ĐẤU TRƯỜNG →</button></section>'+
 '<div class="challenge-mode-grid">'+Object.keys(MODES).map(id=>{const m=MODES[id];return '<label class="challenge-mode-card '+id+'"><input type="radio" name="challenge-mode-choice" value="'+id+'" '+(id==='normal'?'checked':'')+'><span class="mode-rank">'+m.name+'</span><b>'+m.count+' câu</b><small>'+(id==='impossible'?'10–20 phút ngẫu nhiên':m.minutes+' phút')+'</small><strong>+'+m.xp+' EXP · +'+m.coins+' xu</strong></label>'}).join('')+'</div>'+
 '<section class="challenge-loadout panel"><div class="section-head"><div><h3>🎒 Chọn vật phẩm trước khi thử thách</h3><p>Mang theo hoặc sử dụng vật phẩm hỗ trợ đều được ghi nhận riêng.</p></div></div><div class="loadout-grid">'+ITEMS.map(x=>{const qty=Number(data.inventory[x.id])||0,cap=x.id==='skip'?3:x.id==='help'?10:qty,max=Math.min(qty,cap);return '<label class="loadout-item"><div>'+icon(x.icon)+'</div><span><b>'+x.name+'</b><small>'+x.desc+' · Có '+qty+'</small></span><input type="number" min="0" max="'+max+'" value="'+Math.min(max,Number(load[x.id])||0)+'" data-loadout-item="'+x.id+'" '+(max<1?'disabled':'')+'></label>'}).join('')+'</div><p class="challenge-penalty-hint">Trái tim hoặc Time: còn 10% thưởng. Trợ giúp hoặc Skip: còn 50%. Không dùng vật phẩm: 100%.</p><button class="challenge-start-btn" data-challenge-start '+(enough?'':'disabled')+'>BẮT ĐẦU THỬ THÁCH →</button></section>'+
 '<section class="challenge-history panel"><h3>🏅 Bảng thành tích</h3><div class="challenge-leaderboard-group"><h4>Thuần kỹ năng</h4>'+(rows(pure,'pure')||'<p class="sub">Chưa có lượt thuần kỹ năng.</p>')+'</div><div class="challenge-leaderboard-group"><h4>Có dùng trợ giúp</h4>'+(rows(assisted,'assisted')||'<p class="sub">Chưa có lượt mang trợ giúp.</p>')+'</div>'+(legacy.length?'<details class="challenge-legacy-records"><summary>Lịch sử cũ chưa phân loại ('+legacy.length+')</summary>'+rows(legacy,'unknown')+'</details>':'')+'</section></div>';
}
function arenaEncounters(count,wave){return window.ReMindArenaCombat.createArenaEncounters(wave)}
function startArena(){
 const pool=shuffle(arenaPool());if(pool.length<10){notify('Hãy tải lên ít nhất 10 câu trắc nghiệm hợp lệ cho kho Arena.');return}
 const count=Math.min(20,pool.length),wave=1,questionIds=pool.slice(0,count).map(c=>c.id);
 const equipmentStats=window.ReMindArenaCombat.normalizeEquipmentStats(window.ReMindEquipment?.getBonuses(data.equipment,data.equipmentCatalog||[]).totals);
 const maxPlayerHp=window.ReMindArenaCombat.resolveMaxHealth(100,equipmentStats);
 const combat=window.ReMindArenaCombat.createState({encounters:arenaEncounters(count,wave),playerHp:maxPlayerHp,maxPlayerHp,wave});
 data.arenaState={status:'running',combat,questionIds,questionCount:count,usedQuestionIds:[],question:buildArenaQuestion(pool[0]),surgeBonus:false,equipmentStats,startedAt:now()};
 if(!save()){data.arenaState=null;return}
 render();
}
function arenaCurrentCard(){
 const a=data.arenaState;if(!a||!a.combat)return null;
 if(!Number.isInteger(a.combat.questionIndex))a.combat.questionIndex=Math.max(0,Number(a.combat.enemyIndex)||0);
 return arenaPool().find(c=>c.id===a.questionIds[a.combat.questionIndex])||data.cards.find(c=>c.id===a.questionIds[a.combat.questionIndex])||null;
}
function arenaMonsterArt(enemy){
 if(enemy?.isBoss){
  const src=window.ReMindAssets?window.ReMindAssets.resolve('arena.boss.dragon'):'./assets/arena/boss-dragon.svg';
  return '<div class="arena-art-stage arena-dragon-sprite-stage"><div class="arena-dragon-sprite" data-fallback-src="'+src+'" role="img" aria-label="Hỏa Long Thần đang chiến đấu"><span class="arena-dragon-sprite-glow" aria-hidden="true"></span></div><span class="arena-art-aura" aria-hidden="true"></span><span class="arena-art-embers" aria-hidden="true"></span></div>';
 }
 const kind=enemy?.kind||'slime';
 const monsterAssetIds={slime:'arena.monster.slime',wolf:'arena.monster.wolf',guardian:'arena.monster.guardian',knight:'arena.monster.knight'};
 const monsterAsset=monsterAssetIds[kind]||monsterAssetIds.slime;
 if(window.ReMindAssets){
  const src=window.ReMindAssets.resolve(monsterAsset);
  return '<div class="arena-art-stage"><img class="arena-character-image arena-monster-image" src="'+src+'" alt="'+esc(enemy?.name||'Quái vật linh hỏa')+'" loading="eager" decoding="async"><span class="arena-art-aura" aria-hidden="true"></span><span class="arena-art-embers" aria-hidden="true"></span></div>';
 }
 const skins={
  slime:{main:'#fb923c',light:'#ffedd5',dark:'#9a3412',accent:'#fde68a'},
  wolf:{main:'#94a3b8',light:'#e2e8f0',dark:'#334155',accent:'#fb923c'},
  guardian:{main:'#22a06b',light:'#bbf7d0',dark:'#14532d',accent:'#facc15'},
  knight:{main:'#b45309',light:'#fde68a',dark:'#451a03',accent:'#fca5a5'}
 },skin=skins[kind]||skins.slime;
 let silhouette='',detail='';
 if(kind==='slime'){
  silhouette='<path d="M35 137Q34 89 70 70Q91 56 110 37Q130 59 153 68Q190 83 185 137Q163 160 110 163Q57 160 35 137Z"/><path d="M76 71Q54 41 75 20Q99 41 100 59M139 60Q143 31 166 22Q178 48 153 73" fill="'+skin.dark+'"/>';
  detail='<ellipse cx="110" cy="102" rx="42" ry="38" fill="#fff" opacity=".1"/><path d="M64 88Q72 69 91 67M125 65Q148 70 156 91" fill="none" stroke="'+skin.light+'" stroke-width="7" stroke-linecap="round" opacity=".7"/><circle cx="110" cy="78" r="13" fill="'+skin.accent+'" opacity=".8"/><circle cx="110" cy="78" r="5" fill="#fff7ed"/><circle cx="55" cy="119" r="4" fill="'+skin.light+'"/><circle cx="166" cy="117" r="4" fill="'+skin.light+'"/>';
 }else if(kind==='wolf'){
  silhouette='<path d="M42 76 25 15 79 48Q110 33 141 48L195 15 178 79 185 130 151 161 110 171 69 161 35 130Z"/><path d="M72 120Q110 97 148 120L137 151 110 162 83 151Z" fill="'+skin.light+'"/>';
  detail='<path d="M40 52 66 67 56 35ZM180 52 154 67 164 35Z" fill="#e9a7a1" opacity=".8"/><path d="M48 112 65 125 54 135M172 112 155 125 166 135" fill="none" stroke="'+skin.light+'" stroke-width="7" stroke-linecap="round"/><path d="M82 133Q110 118 138 133" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/><path d="M110 145v11" stroke="'+skin.dark+'" stroke-width="3"/>';
 }else if(kind==='guardian'){
  silhouette='<path d="M110 28 174 51 185 112 158 153 110 171 62 153 35 112 46 51Z"/><path d="M110 28 110 171 62 153 35 112 46 51Z" fill="'+skin.dark+'"/><path d="m47 55 63-24 63 24-63 22Z" fill="'+skin.accent+'"/>';
  detail='<path d="m110 77 17 17-17 17-17-17Z" fill="'+skin.accent+'" stroke="#fff3b0" stroke-width="4"/><path d="M110 81v26M97 94h26" stroke="#fff7d6" stroke-width="3"/><path d="M52 119q18-15 31 0m54 0q13-15 31 0" fill="none" stroke="'+skin.light+'" stroke-width="5" stroke-linecap="round"/><path d="m68 145 15-9m54 9-15-9" stroke="'+skin.accent+'" stroke-width="4"/>';
 }else{
  silhouette='<path d="M49 73 35 27 91 43 110 24 129 43 185 27 171 73 181 126 151 160 110 171 69 160 39 126Z"/><path d="M81 36 110 10 139 36 130 61 90 61Z" fill="'+skin.dark+'"/>';
  detail='<path d="M74 83h72l-9 15h-54Z" fill="'+skin.dark+'" stroke="'+skin.accent+'" stroke-width="3"/><path d="M82 88h17m22 0h17" stroke="'+skin.light+'" stroke-width="5" stroke-linecap="round"/><path d="M110 35 110 57m-12-11h24" stroke="#fff1c2" stroke-width="4"/><path d="M80 137h60l-10 17h-40Z" fill="'+skin.dark+'" stroke="'+skin.accent+'" stroke-width="3"/><path d="M110 138v15" stroke="'+skin.light+'" stroke-width="3"/>';
 }
 return '<svg viewBox="0 0 220 180" role="img" aria-label="'+esc(enemy?.name||'Quái vật linh hỏa')+'"><defs><linearGradient id="arena-beast-'+kind+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+skin.light+'"/><stop offset=".48" stop-color="'+skin.main+'"/><stop offset="1" stop-color="'+skin.dark+'"/></linearGradient><radialGradient id="arena-beast-halo-'+kind+'"><stop stop-color="'+skin.accent+'" stop-opacity=".5"/><stop offset="1" stop-color="'+skin.accent+'" stop-opacity="0"/></radialGradient><filter id="arena-beast-glow-'+kind+'"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="110" cy="93" r="88" fill="url(#arena-beast-halo-'+kind+')" opacity=".7"/><ellipse cx="110" cy="165" rx="64" ry="8" fill="#431407" opacity=".22"/><g fill="url(#arena-beast-'+kind+')" stroke="'+skin.accent+'" stroke-width="4" stroke-linejoin="round" filter="url(#arena-beast-glow-'+kind+')">'+silhouette+'</g>'+detail+'<path d="M67 93 98 84 91 113 64 116ZM153 93 122 84 129 113 156 116Z" fill="'+skin.light+'"/><ellipse cx="81" cy="100" rx="5" ry="8" fill="'+skin.dark+'"/><ellipse cx="139" cy="100" rx="5" ry="8" fill="'+skin.dark+'"/><circle cx="82" cy="97" r="2" fill="#fff"/><circle cx="140" cy="97" r="2" fill="#fff"/><path d="M92 133q18 14 36 0" fill="none" stroke="'+skin.dark+'" stroke-width="5" stroke-linecap="round"/><path d="m99 137 6 13 6-10 6 10 6-13" fill="'+skin.light+'"/><circle cx="35" cy="87" r="5" fill="'+skin.accent+'"/><circle cx="185" cy="87" r="5" fill="'+skin.accent+'"/></svg>';
}
function arenaSpiritArt(){
 const src=window.ReMindAssets?window.ReMindAssets.resolve('arena.hero'):'./assets/arena/hero-spirit.svg';
 return '<img class="arena-character-image arena-hero-image" src="'+src+'" alt="Linh hỏa chiến binh" loading="eager" decoding="async">';
}
function arenaPlayMarkup(){
 const a=data.arenaState,c=a.combat,enemy=window.ReMindArenaCombat.currentEnemy(c),card=arenaCurrentCard();
 if(!enemy||!card)return '<section class="panel"><h3>Không tìm thấy câu hỏi của lượt này</h3><button class="secondary-btn" data-arena-exit>Thoát đấu trường</button></section>';
 window.ReMindAssets?.preload(['arena.background','arena.hero','arena.boss.dragon']);
 const q=a.question||(a.question=buildArenaQuestion(card)),activeDebuff=c.debuffs.find(x=>!x.cleansed);
 const hp=Math.max(0,Math.min(100,c.playerHp/c.maxPlayerHp*100));
 return '<div class="challenge-page arena-page"><header class="challenge-live-head"><div><span class="challenge-eyebrow">REMIND ARENA · WAVE '+c.wave+'</span><h2>ĐẤU TRƯỜNG LINH HỎA</h2></div><button class="secondary-btn" data-arena-exit>Rời đấu trường</button></header>'+
 '<div class="arena-battlefield '+(a.lastOutcome==='hit'||a.lastOutcome==='enemy-defeated'?'is-hit':a.lastOutcome==='miss-countered'||a.lastOutcome==='player-defeated'?'is-countered':'')+(a.lastOutcome==='enemy-defeated'?' is-enemy-defeated':'')+'"><div class="arena-battle-glow"></div><div class="arena-vfx-layer" aria-hidden="true"></div><div class="arena-enemy-art '+(enemy.isBoss?'boss':'')+'"><span class="arena-enemy-rank">'+(enemy.isBoss?'BOSS · '+enemy.name:'QUÁI VẬT')+'</span><div class="arena-monster">'+arenaMonsterArt(enemy)+'</div><div class="arena-enemy-hp"><i style="width:'+Math.round(enemy.hp/enemy.maxHp*100)+'%"></i></div><small>HP '+enemy.hp+'/'+enemy.maxHp+'</small><div class="arena-telegraph"><b>⚠ '+esc(enemy.attackName||'Đòn phản công')+'</b><small>'+esc(enemy.telegraph||'Quái đang chuẩn bị phản công.')+' · '+Math.max(0,Math.floor(Number(enemy.counterDamage||10)-Number(a.equipmentStats?.defense||0)))+' sát thương dự kiến</small></div></div><div class="arena-player-art '+(a.lastOutcome==='hit'||a.lastOutcome==='enemy-defeated'?'is-player-striking':a.lastOutcome==='miss-countered'||a.lastOutcome==='player-defeated'?'is-player-hit':'')+'"><div class="arena-spirit-orb">'+arenaSpiritArt()+'</div><b>Hỏa linh chiến binh</b><small>Chuỗi đúng: '+c.correctStreak+' · Spark cấp '+c.sparkTier+'</small></div></div>'+
 '<div class="arena-hud"><div><small>SINH LỰC</small><b>'+c.playerHp+'/'+c.maxPlayerHp+'</b><div class="arena-player-hp"><i style="width:'+hp+'%"></i></div></div><div><small>NHỊP LỰC</small><b>'+c.tempo+'/5</b></div><div><small>ĐÃ HẠ</small><b>'+c.defeated.length+'</b></div><div><small>PHẦN THƯỞNG</small><b>+'+c.pendingRewards.reduce((n,x)=>n+x.xp,0)+' XP</b></div></div>'+
 (activeDebuff?'<div class="arena-debuff">✧ '+esc(activeDebuff.id)+' · Cần '+activeDebuff.progress+' câu đúng để hóa giải</div>':'')+
 '<article class="challenge-question-card arena-question"><div class="question-count">CÂU HỎI '+(c.questionIndex+1)+' / '+a.questionCount+'</div><h3>'+esc(card.question)+'</h3><div class="challenge-options">'+q.choices.map((v,i)=>'<button class="challenge-option" data-arena-answer="'+i+'"><span>'+String.fromCharCode(65+i)+'</span>'+esc(v)+'</button>').join('')+'</div><p class="challenge-no-card">Trả lời đúng để tấn công. Trả lời sai sẽ bị quái phản công.</p></article>'+
 '<section class="arena-actions"><button class="arena-surge-btn" data-arena-surge="double-progress" '+(c.tempo<2?'disabled':'')+'>✦ Bộc phát · 2 Nhịp lực</button><button class="arena-surge-btn" data-arena-surge="cleanse-step" '+(c.tempo<3||!activeDebuff?'disabled':'')+'>✧ Hóa giải · 3 Nhịp lực</button></section></div>';
}
function arenaResultMarkup(){
 const a=data.arenaState,c=a.combat,cleared=c.status==='wave-cleared',exhausted=c.status==='questions-exhausted';
 return '<div class="challenge-page arena-result"><div class="challenge-result-card"><div class="challenge-trophy">'+(cleared?'🔥':'⚔')+'</div><span class="challenge-eyebrow">ENDLESS SURVIVAL · WAVE '+c.wave+'</span><h2>'+(cleared?'ĐỢT QUÁI ĐÃ BỊ ĐÁNH BẠI':exhausted?'HẾT CÂU HỎI':'LỬA LINH ĐÃ TẮT')+'</h2><p>'+(cleared?'Bạn đã dọn sạch đợt quái. Sinh lực được giữ nguyên cho đợt tiếp theo.':exhausted?'Đã hết hoặc không còn đủ câu hỏi mới để mở đợt tiếp theo. Câu đã dùng không lặp lại; phần thưởng từ quái đã hạ vẫn được giữ.':'Bạn đã gục ngã trong đấu trường. Phần thưởng đã hạ được vẫn được giữ.')+'</p><div class="challenge-result-stats"><div><b>'+c.defeated.length+'</b><small>Quái đã hạ</small></div><div><b>'+c.totalCorrect+'</b><small>Câu đúng</small></div><div><b>'+c.totalWrong+'</b><small>Câu sai</small></div></div><div class="challenge-payout"><b>+'+c.pendingRewards.reduce((n,x)=>n+x.xp,0)+' EXP · +'+c.pendingRewards.reduce((n,x)=>n+x.currency,0)+' xu</b><small>Phần thưởng đã cộng ngay khi hạ quái, không bị mất khi kết thúc lượt.</small></div>'+(cleared?'<button class="arena-start-btn" data-arena-next>TIẾP TỤC ĐỢT '+(c.wave+1)+' →</button>':'<button class="arena-start-btn" data-arena-restart>CHƠI LẠI</button>')+'<button class="secondary-btn" data-arena-exit>Rời đấu trường</button></div></div>';
}
function answerArena(index){
 const a=data.arenaState;if(!a||a.status!=='running')return;
 const card=arenaCurrentCard(),q=a.question||(a.question=buildArenaQuestion(card)),chosen=q.choices[index];if(chosen===undefined)return;
 const snapshot={arenaState:JSON.parse(JSON.stringify(a)),xp:data.xp,coins:data.coins,activeTree:data.activeTree===undefined?undefined:JSON.parse(JSON.stringify(data.activeTree)),treeCollection:JSON.parse(JSON.stringify(data.treeCollection||{})),treeGarden:JSON.parse(JSON.stringify(data.treeGarden||[])),seedShop:JSON.parse(JSON.stringify(data.seedShop||{}))};
 const correct=normalizeAnswer(chosen)===normalizeAnswer(q.answer),combat=window.ReMindArenaCombat,enemy=combat.currentEnemy(a.combat);
 const equipmentStats=combat.normalizeEquipmentStats(a.equipmentStats);
 const baseDamage=enemy?.isBoss?2:1,baseCounterDamage=Number.isFinite(Number(enemy?.counterDamage))?Number(enemy.counterDamage):(enemy?.isBoss?15:10);
 const playerDamage=combat.resolveEquipmentDamage(baseDamage,equipmentStats);
 const counterDamage=combat.resolveCounterDamage(baseCounterDamage,equipmentStats);
 const result=combat.answerTurn(a.combat,{correct,playerDamage,counterDamage,tempoGain:enemy?.isBoss?2:1});
 a.lastOutcome=result.outcome;
 if(correct){
  const debuff=a.combat.debuffs.find(x=>!x.cleansed);
  if(debuff)combat.cleanseProgress(a.combat,debuff.id,a.surgeBonus?2:1);
  if(result.reward&&a.surgeBonus)result.reward.xp*=2;
  a.surgeBonus=false;
  if(result.reward&&!a.combat.rewardIds.includes(result.reward.id+'-paid')){
   a.combat.rewardIds.push(result.reward.id+'-paid');
   data.xp=(Number(data.xp)||0)+result.reward.xp;
   data.coins=(Number(data.coins)||0)+result.reward.currency;
   treeXp(result.reward.xp);
  }
 }
 if(card?.id){
  if(!Array.isArray(a.usedQuestionIds))a.usedQuestionIds=(a.questionIds||[]).slice(0,Math.max(0,Number(a.combat.questionIndex)||0));
  if(!a.usedQuestionIds.includes(card.id))a.usedQuestionIds.push(card.id);
 }
 if(a.combat.status==='wave-cleared'){
  a.combat.questionIndex=Math.min(a.questionCount,(Number(a.combat.questionIndex)||0)+1);
  a.status='wave-cleared';
 }
 else if(a.combat.status==='defeated')a.status='defeated';
 else {
  const consumed=combat.consumeQuestion(a.combat,a.questionCount);
  if(consumed.exhausted)a.status='questions-exhausted';
  else {const nextCard=arenaCurrentCard();a.question=nextCard?buildArenaQuestion(nextCard):null;}
 }
 a.surgeBonus=false;
 if(correct)onQuestionAnswered(card,false);
 if(!save()){
  data.arenaState=snapshot.arenaState;data.xp=snapshot.xp;data.coins=snapshot.coins;
  if(snapshot.activeTree===undefined)delete data.activeTree;else data.activeTree=snapshot.activeTree;
  data.treeCollection=snapshot.treeCollection;data.treeGarden=snapshot.treeGarden;data.seedShop=snapshot.seedShop;
  notify('Không thể lưu lượt đánh. Câu hỏi, HP và phần thưởng đã được hoàn tác; hãy thử lại.');render();return;
 }
 render();
}
function useArenaSurge(type){
 const a=data.arenaState;if(!a||a.status!=='running')return;
 const snapshot=JSON.parse(JSON.stringify(a));
 const result=window.ReMindArenaCombat.useSurge(a.combat,type);
 if(!result.ok){notify('Chưa đủ Nhịp lực hoặc không có hiệu ứng cần hóa giải.');return}
 if(type==='double-progress')a.surgeBonus=true;
 if(!save()){data.arenaState=snapshot;notify('Không thể lưu kỹ năng. Nhịp lực và hiệu ứng đã được hoàn tác; hãy thử lại.');render();return}
 render();
}
function nextArenaWave(){
 const a=data.arenaState;if(!a||a.status!=='wave-cleared')return;
 const snapshot=JSON.parse(JSON.stringify(a));
 const legacyUsed=(a.questionIds||[]).slice(0,Math.max(0,Number(a.combat.questionIndex)||0));
 if(a.status==='wave-cleared'&&a.question?.cardId)legacyUsed.push(a.question.cardId);
 const used=new Set([...(Array.isArray(a.usedQuestionIds)?a.usedQuestionIds:[]),...legacyUsed].map(String));
 a.usedQuestionIds=[...used];
 const wave=a.combat.wave+1;
 const pool=shuffle(window.ReMindArenaQuestionPool.selectUnusedQuestions(arenaPool(),[...used],20));
 const required=window.ReMindArenaCombat.minimumWaveQuestions(wave);
 if(pool.length<required){a.status='questions-exhausted';a.combat.status='questions-exhausted';if(!save()){data.arenaState=snapshot;notify('Không thể lưu kết quả Arena. Tiến trình trước đó vẫn được giữ.')}render();return}
 const count=pool.length,nextIds=pool.slice(0,count).map(c=>c.id);
 if(!window.ReMindArenaCombat.beginNextWave(a.combat,arenaEncounters(5,wave)))return;
 a.questionIds=nextIds;a.questionCount=count;a.question=buildArenaQuestion(pool[0]);a.status='running';
 if(wave%2===0)window.ReMindArenaCombat.addDebuff(a.combat,{id:'Sương mù linh lực',requiredProgress:3});
 if(!save()){data.arenaState=snapshot;notify('Không thể lưu đợt mới. Tiến trình trước đó vẫn được giữ.')}render();
}
function arenaPausedMarkup(){const a=data.arenaState,c=a.combat,enemy=window.ReMindArenaCombat.currentEnemy(c);return '<div class="challenge-page arena-result"><div class="challenge-result-card"><div class="challenge-trophy">🔥</div><span class="challenge-eyebrow">ENDLESS SURVIVAL · WAVE '+c.wave+'</span><h2>TRẬN ĐẤU ĐANG TẠM DỪNG</h2><p>'+(enemy?'Đang đối đầu với '+esc(enemy.name)+'.':'Tiến trình Arena đã được lưu.')+' Bạn có thể tiếp tục mà không mất tiến trình.</p><div class="challenge-result-stats"><div><b>'+c.playerHp+'/'+c.maxPlayerHp+'</b><small>Sinh lực</small></div><div><b>'+c.defeated.length+'</b><small>Quái đã hạ</small></div><div><b>'+c.questionIndex+'/'+a.questionCount+'</b><small>Câu đã dùng</small></div></div><button class="arena-start-btn" data-arena-resume>TIẾP TỤC CHIẾN ĐẤU →</button><button class="secondary-btn" data-arena-abandon>Rời trận và bỏ lượt</button></div></div>'}
function resumeArena(){const a=data.arenaState;if(!a||a.status!=='paused')return;const previous=a.resumeStatus||((a.combat?.status==='running')?'running':a.combat?.status);a.status=['running','wave-cleared','defeated','questions-exhausted'].includes(previous)?previous:'running';delete a.resumeStatus;a.resumedAt=now();if(!save()){a.status='paused';a.resumeStatus=previous;return}render()}
function exitArena(){const a=data.arenaState;if(!a)return;const previous=a.status;a.resumeStatus=previous;a.status='paused';if(!save()){a.status=previous;delete a.resumeStatus;return}render()}
function abandonArena(){const previous=data.arenaState;data.arenaState=null;if(!save()){data.arenaState=previous;notify('Không thể lưu thay đổi. Trận đấu vẫn được giữ lại.');return}render()}
function startChallenge(id,load){const m=MODES[id],pool=bank();if(!m||pool.length<300){notify('Kho flashcard cần ít nhất 300 câu hợp lệ.');return}const chosen={};for(const x of ITEMS){const cap=x.id==='skip'?3:x.id==='help'?10:999;chosen[x.id]=Math.min(cap,Number(data.inventory[x.id])||0,Math.max(0,Math.floor(Number(load[x.id])||0)))}const ids=shuffle(pool).slice(0,m.count).map(x=>x.id);if(ids.length!==m.count)return notify('Không đủ câu hỏi cho mức này.');const mins=id==='impossible'?10+Math.floor(Math.random()*11):m.minutes,t=now();data.challengePrefs.loadout=chosen;data.challengeState={id:String(t)+'-'+Math.random(),mode:id,modeName:m.name,questionIds:ids,index:0,points:0,correct:0,wrong:0,extraHearts:0,skipUsed:0,helpUsed:0,used:{heart:0,help:0,skip:0,time30:0,time60:0,time300:0},loadout:chosen,hasUsedItems:Object.values(chosen).some(v=>Number(v)>0),pureSkill:!Object.values(chosen).some(v=>Number(v)>0),startedAt:t,endsAt:t+mins*60000,totalMinutes:mins,status:'running',rewardGranted:false,question:buildQuestion(data.cards.find(x=>x.id===ids[0]))};save();render();beginTimer()}
function clock(ms){const n=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function clearTimer(){if(timer){clearInterval(timer);timer=null}}
function beginTimer(){clearTimer();if(data.challengeState?.status!=='running')return;tick();timer=setInterval(tick,1000)}
function tick(){const s=data.challengeState;if(!s||s.status!=='running'){clearTimer();return}const left=s.endsAt-now(),el=document.getElementById('challenge-time');if(el)el.textContent=clock(left);if(left<=0)finish(false,'Hết thời gian')}
function playMarkup(){const s=data.challengeState,q=s.question||(s.question=buildQuestion(data.cards.find(c=>c.id===s.questionIds[s.index]))),total=s.questionIds.length,extra=Number(s.extraHearts)||0,left=Math.max(0,5+extra-s.wrong),buttons=[['heart','❤️ +5 tim'],['help','💡 Trợ giúp'],['skip','⏭ Skip'],['time30','+30s'],['time60','+1 phút'],['time300','+5 phút']];return '<div class="challenge-page challenge-live"><header class="challenge-live-head"><div><span class="challenge-eyebrow">ARENA IN PROGRESS</span><h2>'+esc(s.modeName)+'</h2></div><button class="secondary-btn" data-challenge-exit>Thoát màn hình</button></header><div class="challenge-hud"><div><small>THỜI GIAN</small><b id="challenge-time">'+clock(s.endsAt-now())+'</b></div><div><small>TIẾN ĐỘ</small><b>'+s.index+'/'+total+'</b></div><div><small>ĐIỂM</small><b>'+s.points+'</b></div><div><small>TIM CÒN</small><b>'+left+'/'+(5+extra)+'</b></div></div><div class="challenge-progress"><i style="width:'+Math.floor(s.index/total*100)+'%"></i></div><article class="challenge-question-card"><div class="question-count">CÂU '+(s.index+1)+' / '+total+'</div><h3>'+esc(q.question)+'</h3><div class="challenge-options">'+q.choices.map((v,i)=>'<button class="challenge-option" data-challenge-answer="'+i+'"><span>'+String.fromCharCode(65+i)+'</span>'+esc(v)+'</button>').join('')+'</div><p class="challenge-no-card">Không lật Flashcard hoặc hiển thị mặt sau đáp án trong Challenge Mode.</p></article><section class="challenge-item-bar"><div class="challenge-item-summary"><b>Vật phẩm mang theo</b><small>Skip '+s.skipUsed+'/3 · Trợ giúp '+s.helpUsed+'/10</small></div><div class="challenge-item-actions">'+buttons.map(([id,label])=>{let off=!(s.loadout[id]>0);if(id==='skip')off=off||s.skipUsed>=3;if(id==='help')off=off||s.helpUsed>=10||q.helpUsed;return '<button class="challenge-item-btn" data-challenge-item="'+id+'" '+(off?'disabled':'')+'>'+label+' <small>×'+(s.loadout[id]||0)+'</small></button>'}).join('')+'</div></section></div>'}
function advance(){const s=data.challengeState;s.index++;s.question=null;if(s.index>=s.questionIds.length){finish(true,'Hoàn thành tất cả câu hỏi');return}s.question=buildQuestion(data.cards.find(c=>c.id===s.questionIds[s.index]));save();render()}
function answer(i){const s=data.challengeState;if(!s||s.status!=='running')return;if(now()>=s.endsAt){finish(false,'Hết thời gian');return}const q=s.question,a=q?.choices[i];if(a===undefined)return;const c=data.cards.find(x=>x.id===q.cardId);if(c)onQuestionAnswered(c);if(normalizeAnswer(a)===normalizeAnswer(q.answer)){s.correct++;s.points++}else s.wrong++;if(s.wrong>5+(Number(s.extraHearts)||0)){finish(false,'Hết tim');return}advance()}
function useItem(id){const s=data.challengeState;if(!s||s.status!=='running'||now()>=s.endsAt||!(s.loadout[id]>0)||!(data.inventory[id]>0))return;s.hasUsedItems=true;s.pureSkill=false;if(id==='skip'&&s.skipUsed>=3){finish(false,'Vượt giới hạn Skip');return}if(id==='help'&&(s.helpUsed>=10||s.question.helpUsed)){if(s.helpUsed>=10)finish(false,'Vượt giới hạn Trợ giúp');else notify('Mỗi câu chỉ dùng Trợ giúp một lần.');return}if(id==='help'){const wrong=s.question.choices.map((v,i)=>({v,i})).filter(x=>normalizeAnswer(x.v)!==normalizeAnswer(s.question.answer));if(!wrong.length)return;const idx=wrong[Math.floor(Math.random()*wrong.length)].i;s.question.choices.splice(idx,1);s.question.helpUsed=true;s.helpUsed++;s.used.help++}else if(id==='skip'){const c=data.cards.find(x=>x.id===s.question.cardId);if(c)onQuestionAnswered(c);s.skipUsed++;s.used.skip++;data.inventory.skip--;s.loadout.skip--;save();advance();return}else if(id==='heart'){s.extraHearts+=5;s.used.heart++}else if(['time30','time60','time300'].includes(id)){s.endsAt+=(id==='time30'?30:id==='time60'?60:300)*1000;s.used[id]++}else return;data.inventory[id]--;s.loadout[id]--;save();render()}
function finish(success,reason){const s=data.challengeState;if(!s||s.status!=='running'||s.rewardGranted)return;clearTimer();const m=MODES[s.mode];let mult=0,xp=0,coins=0;if(success){mult=(s.used.heart||(s.used.time30+s.used.time60+s.used.time300)>0)?0.1:(s.used.help||s.used.skip)?0.5:1;xp=Math.floor(m.xp*mult);coins=Math.floor(m.coins*mult);data.xp=(Number(data.xp)||0)+xp;data.coins=(Number(data.coins)||0)+coins;treeXp(xp);s.status='completed'}else s.status='failed';s.success=!!success;s.hasUsedItems=!!(s.hasUsedItems||Object.values(s.used||{}).some(v=>Number(v)>0));s.pureSkill=!s.hasUsedItems;s.reason=reason||'';s.xp=xp;s.coins=coins;s.multiplier=mult;s.rewardGranted=true;s.finishedAt=now();data.challengeHistory.push({id:s.id,modeName:s.modeName,points:s.points,total:s.questionIds.length,success:!!success,hasUsedItems:s.hasUsedItems,pureSkill:s.pureSkill,xp,coins,finishedAt:now()});if(data.challengeHistory.length>50)data.challengeHistory=data.challengeHistory.slice(-50);save();render();notify(success?'Hoàn thành: +'+xp+' EXP, +'+coins+' xu.':'Thử thách kết thúc. Lượt này không nhận thưởng.')}
function resultMarkup(){const s=data.challengeState,assisted=!!(s.hasUsedItems||Object.values(s.loadout||{}).some(v=>Number(v)>0)||Object.values(s.used||{}).some(v=>Number(v)>0));return '<div class="challenge-page challenge-result"><div class="challenge-result-card"><div class="challenge-trophy">'+(s.success?'🏆':'⌛')+'</div><span class="challenge-eyebrow">CHALLENGE REPORT</span><h2>'+(s.success?'THỬ THÁCH HOÀN THÀNH':'THỬ THÁCH KẾT THÚC')+'</h2><p>'+esc(s.reason||'')+'</p><div class="challenge-result-stats"><div><b>'+s.points+'</b><small>Điểm câu đúng</small><span class="challenge-skill-label '+(assisted?'assisted':'pure')+'">'+(assisted?'Có dùng trợ giúp':'Thuần kỹ năng')+'</span></div><div><b>'+s.correct+'/'+s.questionIds.length+'</b><small>Đúng / Tổng</small></div><div><b>'+s.wrong+'</b><small>Câu sai</small></div></div><div class="challenge-payout"><b>'+(s.success?'+'+s.xp+' EXP · +'+s.coins+' xu':'0 EXP · 0 xu')+'</b><small>'+(s.success?'Mức thưởng '+Math.round(s.multiplier*100)+'% theo vật phẩm đã sử dụng.':'Không đạt yêu cầu, phần thưởng bằng 0.')+'</small></div><button class="challenge-start-btn" data-challenge-retry>CHỌN THỬ THÁCH KHÁC</button><button class="secondary-btn" data-go="overview">Về trang chủ</button></div></div>'}
function bindPage(page){if(page==='shop'){document.querySelectorAll('[data-shop-tab]').forEach(button=>button.onclick=()=>{activeStoreTab=button.dataset.shopTab;document.querySelectorAll('[data-shop-tab]').forEach(tab=>{const on=tab.dataset.shopTab===activeStoreTab;tab.classList.toggle('active',on);tab.setAttribute('aria-selected',on?'true':'false')});document.querySelectorAll('[data-shop-panel]').forEach(panel=>panel.hidden=panel.dataset.shopPanel!==activeStoreTab)})}if(page==='challenge'){const arenaStart=document.querySelector('[data-arena-start]');if(arenaStart)arenaStart.onclick=startArena;const arenaImport=document.querySelector('[data-arena-import]');if(arenaImport)arenaImport.onchange=async event=>{const file=event.target.files?.[0];if(!file)return;try{const parsed=window.ReMindArenaQuestionPool.parseFile(await file.text(),file.name);if(parsed.questions.length<10){notify('Chỉ nhận '+parsed.questions.length+' câu hợp lệ. Cần ít nhất 10 câu trắc nghiệm có đáp án và lựa chọn.');return}const previous=data.arenaQuestionPool;data.arenaQuestionPool=parsed.questions;if(!save()){data.arenaQuestionPool=previous;notify('Không thể lưu kho câu hỏi. Dữ liệu cũ được giữ nguyên.');return}notify('Đã nhập '+parsed.questions.length+' câu Arena; loại '+parsed.rejected+' dòng không hợp lệ.');render()}catch(error){notify('Không đọc được kho câu hỏi: '+String(error?.message||error))}};const arenaResume=document.querySelector('[data-arena-resume]');if(arenaResume)arenaResume.onclick=resumeArena;const arenaAbandon=document.querySelector('[data-arena-abandon]');if(arenaAbandon)arenaAbandon.onclick=()=>{if(window.confirm('Bỏ lượt Arena hiện tại? Phần thưởng đã nhận vẫn được giữ.'))abandonArena()};document.querySelectorAll('[data-arena-answer]').forEach(x=>x.onclick=()=>answerArena(Number(x.dataset.arenaAnswer)));document.querySelectorAll('[data-arena-surge]').forEach(x=>x.onclick=()=>useArenaSurge(x.dataset.arenaSurge));const arenaNext=document.querySelector('[data-arena-next]');if(arenaNext)arenaNext.onclick=nextArenaWave;const arenaRestart=document.querySelector('[data-arena-restart]');if(arenaRestart)arenaRestart.onclick=startArena;document.querySelectorAll('[data-arena-exit]').forEach(x=>x.onclick=exitArena);const start=document.querySelector('[data-challenge-start]');if(start)start.onclick=()=>{const mode=document.querySelector('input[name="challenge-mode-choice"]:checked')?.value||'normal',load={};document.querySelectorAll('[data-loadout-item]').forEach(x=>load[x.dataset.loadoutItem]=Math.floor(Number(x.value)||0));startChallenge(mode,load)};document.querySelectorAll('[data-challenge-answer]').forEach(x=>x.onclick=()=>answer(Number(x.dataset.challengeAnswer)));document.querySelectorAll('[data-challenge-item]').forEach(x=>x.onclick=()=>useItem(x.dataset.challengeItem));const exit=document.querySelector('[data-challenge-exit]');if(exit)exit.onclick=()=>navigate('overview');const retry=document.querySelector('[data-challenge-retry]');if(retry)retry.onclick=()=>{data.challengeState=null;save();render()};if(data.challengeState?.status==='running')beginTimer()}if(page==='garden')document.querySelectorAll('[data-tree-chop]').forEach(x=>x.onclick=chop);document.querySelectorAll('[data-sell-tree]').forEach(x=>x.onclick=()=>sellTree(x.dataset.sellTree));if(page==='inventory')document.querySelectorAll('[data-plant-seed]').forEach(x=>x.onclick=()=>plant(x.dataset.plantSeed));if(page==='inventory'){document.querySelectorAll('[data-equip-item]').forEach(button=>button.onclick=()=>{const before=JSON.stringify(data.equipment);const result=window.ReMindEquipment.equip(data.equipment,button.dataset.equipItem,data.equipmentCatalog,data.equipmentInventory);if(!result.ok){notify('Không thể trang bị vật phẩm này.');return}if(result.changed&&!save()){data.equipment=window.ReMindEquipment.createState(JSON.parse(before));return}render();notify('Đã trang bị thành công.')});document.querySelectorAll('[data-unequip-slot]').forEach(button=>button.onclick=()=>{const before=JSON.stringify(data.equipment);const result=window.ReMindEquipment.unequip(data.equipment,button.dataset.unequipSlot);if(!result.ok||!result.changed)return;if(!save()){data.equipment=window.ReMindEquipment.createState(JSON.parse(before));return}render();notify('Đã tháo trang bị.')})}if(page==='collection'){document.querySelectorAll('[data-tree-details]').forEach(x=>x.onclick=()=>{selectedTree=x.dataset.treeDetails;render()});document.querySelectorAll('[data-tree-filter]').forEach(x=>x.onclick=()=>{filter=x.dataset.treeFilter;render()});const c=document.querySelector('[data-tree-close]');if(c)c.onclick=()=>{selectedTree=null;render()}}document.querySelectorAll('[data-claim-mission]').forEach(x=>x.onclick=()=>claimMission(Number(x.dataset.claimMission)));document.querySelectorAll('[data-buy-spirit]').forEach(x=>x.onclick=()=>buySpiritRelic(x.dataset.buySpirit));document.querySelectorAll('[data-use-spirit-item]').forEach(x=>x.onclick=()=>useSpiritRelic(x.dataset.useSpiritItem))}
function onNavigate(page){if(page==='challenge'){if(data.challengeState?.status==='running'&&now()>=data.challengeState.endsAt)finish(false,'Hết thời gian');else if(data.challengeState?.status==='running')beginTimer()}else clearTimer()}
function onStartup(){
 data.seedInventory=data.seedInventory&&typeof data.seedInventory==='object'?data.seedInventory:{};
 data.treeCollection=data.treeCollection&&typeof data.treeCollection==='object'?data.treeCollection:{};
 data.treeGarden=Array.isArray(data.treeGarden)?data.treeGarden.filter(t=>t&&typeof t==='object'&&!Array.isArray(t)):[];
 data.seedShop=Object.assign({totalUniqueQuestions:0,lastRefreshCount:0,offers:[],seenQuestionKeys:[]},data.seedShop||{});
 data.seedShop.totalUniqueQuestions=Number(data.seedShop.totalUniqueQuestions)||0;
 data.seedShop.lastRefreshCount=Number(data.seedShop.lastRefreshCount)||0;
 data.seedShop.offers=Array.isArray(data.seedShop.offers)?data.seedShop.offers:[];
 data.seedShop.seenQuestionKeys=Array.isArray(data.seedShop.seenQuestionKeys)?data.seedShop.seenQuestionKeys:[];
 data.dailyMissions=Object.assign({date:'',ids:[],claimed:[],manualDone:[]},data.dailyMissions||{});
 data.dailyMissions.ids=Array.isArray(data.dailyMissions.ids)?data.dailyMissions.ids:[];
 data.dailyMissions.claimed=Array.isArray(data.dailyMissions.claimed)?data.dailyMissions.claimed:[];
 data.dailyMissions.manualDone=Array.isArray(data.dailyMissions.manualDone)?data.dailyMissions.manualDone:[];
 data.challengeHistory=Array.isArray(data.challengeHistory)?data.challengeHistory:[];
  data.arenaQuestionPool=Array.isArray(data.arenaQuestionPool)&&window.ReMindArenaQuestionPool?.normalizePool?window.ReMindArenaQuestionPool.normalizePool(data.arenaQuestionPool).questions:[];
 data.challengePrefs=Object.assign({loadout:{}},data.challengePrefs||{});
 data.treeGarden.forEach(t=>{
  const s=tree(t.speciesId);
  if(s&&!(Number(t.seedPrice)>0))t.seedPrice=s.seedPrice;
  if(!t.effectId){t.effectId='normal';t.effectMultiplier=1;}
  if(t.effectMultiplier===undefined)t.effectMultiplier=effectOf(t).multiplier;
  if(!t.status)t.status=t.effectId==='dead'?'dead':'harvested';
  if(t.soldAt)t.status='sold';
  if(t.completionRewardClaimed===undefined)t.completionRewardClaimed=!!(s&&Number(t.exp)>=s.expTotal);
 });
 if(data.treeStageSchema!==TREE_STAGE_SCHEMA){
  Object.entries(data.treeCollection).forEach(([id,entry])=>{
   const species=tree(id);if(!species||!entry||typeof entry!=='object')return;
   const oldStages=Array.isArray(entry.unlockedStages)?entry.unlockedStages:[];
   entry.unlockedStages=[...new Set(oldStages.map(stage=>mapLegacyStage(species,stage)))].sort((a,b)=>a-b);
  });
  data.treeGarden.forEach(t=>{
   const species=tree(t.speciesId);if(!species)return;
   t.stage=Number.isFinite(Number(t.exp))?stageFromExp(species,t.exp):mapLegacyStage(species,t.stage);
  });
  data.treeStageSchema=TREE_STAGE_SCHEMA;
 }
 const active=data.activeTree,s=active&&tree(active.speciesId);
 if(active&&!active.effectId){active.effectId='normal';active.effectMultiplier=1;}
 if(active&&active.effectMultiplier===undefined)active.effectMultiplier=effectOf(active).multiplier;
 if(s){
  active.exp=Math.min(s.expTotal,Math.max(0,Number(active.exp)||0));
  active.stage=stageFromExp(s,active.exp);
  unlock(s,active.stage);
  if(active.exp>=s.expTotal&&!active.completionRewardClaimed)claimTreeCompletion(active,s,true);
 }
 save();
}return{knowledgeTreeMarkup,dailyMissionsMarkup,shopPage,buyItem,inventoryPage,gardenPage,collectionPage,challengePage,bindPage,onQuestionAnswered,onXpEarned:treeXp,onNavigate,onStartup,sellTree,useSpiritRelic,buySpiritRelic,missionProgress,missionReady,claimMission}
}
window.ReMindGamification={create};
})();