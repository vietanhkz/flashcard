(() => {
'use strict';

const KEY='remind-desktop-data-v1', DAY=86400000;
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const now=()=>Date.now();
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const SUBJECTS=[
 {name:'Vật lí',icon:'⚛️',color:'#dbeafe',ink:'#2356b7'},
 {name:'Hóa học',icon:'⚗️',color:'#d8f5ec',ink:'#087d67'},
 {name:'Sinh học',icon:'🧬',color:'#dcfce7',ink:'#15803d'},
 {name:'Toán học',icon:'π',color:'#dbeafe',ink:'#2563eb'},
 {name:'Ngữ văn',icon:'📖',color:'#ffedd5',ink:'#9a3412'},
 {name:'Tiếng Anh',icon:'🇬🇧',color:'#fce7f3',ink:'#9d174d'},
 {name:'Khác',icon:'🌐',color:'#e2e8f0',ink:'#475569'}
];
const MODES=[
 {id:'flashcard',name:'Flashcard',sub:'Lật thẻ ghi nhớ',icon:'▢',color:'violet'},
 {id:'mcq',name:'Nhiều lựa chọn',sub:'Chọn 1 đáp án đúng',icon:'☷',color:'blue'},
 {id:'cloze',name:'Điền khuyết',sub:'Điền từ / công thức còn thiếu',icon:'A__',color:'orange'},
 {id:'tf',name:'Đúng / Sai',sub:'Nhận định lí thuyết',icon:'✓✕',color:'green'},
 {id:'select-correct',name:'Chọn ý đúng',sub:'Chọn nhiều nhận định đúng',icon:'＋',color:'blue'},
 {id:'select-wrong',name:'Chọn ý sai',sub:'Chọn nhiều nhận định sai',icon:'－',color:'orange'},
 {id:'tf-matrix',name:'Đúng / Sai từng ý',sub:'Đánh giá riêng từng nhận định',icon:'☑',color:'green'},
 {id:'short-answer',name:'Trả lời ngắn',sub:'Nhập đáp số dạng số',icon:'123',color:'violet'},
 {id:'mixed',name:'Luyện tập hỗn hợp',sub:'Kết hợp nhiều dạng câu hỏi',icon:'⤨',color:'pink'}
];
const ICONS=['⚛️','⚗️','🧬','π','📖','🇬🇧','🧪','🔬','🧫','🧲','📐','🧮','📝','🌍','🏛️','🎓','🧠','📚'];
const COLORS=['#6c63d9','#259b78','#d97736','#3479c9','#b75aa0','#4c8a9b','#8b7a45','#56677f'];
const seed={
 decks:[
  {id:'chem',name:'Hóa học 12',subject:'Hóa học',icon:'⚗️',color:'#239b78',description:'Kiến thức Hóa học lớp 12',settings:{dailyGoal:20,sessionLimit:20,order:'random'}},
  {id:'math',name:'Toán TSA',subject:'Toán học',icon:'π',color:'#687bdd',description:'Toán học và đánh giá tư duy',settings:{dailyGoal:20,sessionLimit:20,order:'random'}},
  {id:'phy',name:'Vật lý 12',subject:'Vật lí',icon:'⚛️',color:'#df994b',description:'Kiến thức Vật lý lớp 12',settings:{dailyGoal:20,sessionLimit:20,order:'random'}}
 ],
 cards:[
  {id:'c1',deckId:'chem',question:'Số oxi hóa của oxygen trong hầu hết hợp chất là bao nhiêu?',answer:'Thông thường là −2. Ngoại lệ: peroxide (−1), OF₂ (+2), đơn chất O₂ (0).',tags:['số oxi hóa'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0},
  {id:'c2',deckId:'chem',question:'Chất khử là chất như thế nào?',answer:'Chất nhường electron, làm tăng số oxi hóa của chính nó.',tags:['oxi hóa khử'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0},
  {id:'c3',deckId:'math',question:'Đạo hàm của y = xⁿ là gì?',answer:"y' = n·xⁿ⁻¹ (trên miền xác định phù hợp).",tags:['đạo hàm'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0},
  {id:'c4',deckId:'phy',question:'Công thức tính công suất điện?',answer:'P = U·I = I²R = U²/R.',tags:['điện học'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0}
 ],
 logs:[],dailyGoal:20,theme:'light',reminderEnabled:false,reminderTime:'19:30',
 studyPrefs:{selectedDeckIds:null,mode:'mixed',questionCount:20,order:'random',dueOnly:false,timeLimits:{tf:45,select:60,'tf-matrix':90,'short-answer':90,mcq:45,cloze:60,flashcard:0}},
 profile:{name:'Người học ReMind',avatar:'🎓',level:1,xp:0},fireSpirit:{goalPreset:'medium',streak:0,bestStreak:0,pet:{name:'Đốm lửa',species:null,stage:'ember',color:'orange'},collection:[],inventory:{fireCharm:0,phoenixFeather:0,reviveHeart:0},coins:0,memorials:[]},music:{tracks:[],volume:65,mode:'sequential'},notes:[]
};
let data;
try{data=JSON.parse(localStorage.getItem(KEY))||JSON.parse(JSON.stringify(seed))}catch{data=JSON.parse(JSON.stringify(seed))}
data.decks=Array.isArray(data.decks)?data.decks:[];
data.cards=Array.isArray(data.cards)?data.cards:[];
data.logs=Array.isArray(data.logs)?data.logs:[];
data.studyPrefs=Object.assign({},seed.studyPrefs,data.studyPrefs||{});data.studyPrefs.timeLimits=Object.assign({},seed.studyPrefs.timeLimits,data.studyPrefs.timeLimits||{});data.profile=Object.assign({},seed.profile,data.profile||{});data.fireSpirit=Object.assign({},seed.fireSpirit,data.fireSpirit||{});data.fireSpirit.pet=Object.assign({},seed.fireSpirit.pet,data.fireSpirit?.pet||{});data.fireSpirit.inventory=Object.assign({},seed.fireSpirit.inventory,data.fireSpirit?.inventory||{});data.music=Object.assign({},seed.music,data.music||{});data.notes=Array.isArray(data.notes)?data.notes:[];
data.decks.forEach((d,i)=>{
 if(!d.subject)d.subject=inferSubject(d.name);
 const s=subjectInfo(d.subject);
 if(!d.icon)d.icon=s.icon;
 if(!d.color)d.color=s.ink;
 if(!d.description)d.description='';
 d.settings=Object.assign({dailyGoal:20,sessionLimit:20,mode:'mixed',order:'random',dueOnly:false},d.settings||{});
});
data.cards.forEach(c=>{if(!Array.isArray(c.tags))c.tags=[];if(typeof c.image!=='string')c.image=null;if(typeof c.answerImage!=='string')c.answerImage=null});
let page='overview',activeSubject='Tất cả',studyIndex=0,showAnswer=false,selectedDeck='all',search='',draft=[],toastTimer=null,pendingImage=null,pendingAnswerImage=null,session=null,quizState=null,questionTimer=null,secondsLeft=0,musicObjectUrl=null,currentTrackIndex=-1,musicBubbleDragged=false;

function inferSubject(name){
 const n=String(name||'').toLowerCase();
 if(/vật lí|vật lý|physics|cơ học|dao động|điện học/.test(n))return 'Vật lí';
 if(/hóa|hoá|chem|polymer|este|amin|cacbohydrat|carbohydrat/.test(n))return 'Hóa học';
 if(/sinh|biology|protein|gene|gen|tế bào/.test(n))return 'Sinh học';
 if(/toán|math|tsa|đạo hàm|tích phân/.test(n))return 'Toán học';
 if(/văn|literature|thơ|truyện/.test(n))return 'Ngữ văn';
 if(/anh|english|vocabulary|ielts/.test(n))return 'Tiếng Anh';
 return 'Khác';
}
function subjectInfo(name){return SUBJECTS.find(x=>x.name===name)||SUBJECTS[6]}
function subjectAsset(subject){
 const map={'Vật lí':'physics','Hóa học':'chemistry','Sinh học':'biology','Toán học':'math','Ngữ văn':'literature','Tiếng Anh':'english','Khác':'other'};
 return map[subject]||'other';
}
function logoHtml(subject,cls,custom){
 if(custom)return '<span class="'+(cls||'subject-logo')+' custom-logo">'+esc(custom)+'</span>';
 return '<img class="'+(cls||'subject-logo')+'" src="./assets/icons/'+subjectAsset(subject)+'.svg" alt="" draggable="false">';
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){notify('Bộ nhớ gần đầy. Hãy giảm dung lượng ảnh trong flashcard hoặc xuất bản sao lưu.');}}
function notify(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.add('hidden'),3000)}
function due(){return data.cards.filter(c=>Number(c.dueAt||0)<=now()).sort((a,b)=>(a.dueAt||0)-(b.dueAt||0))}
function today(){return data.logs.filter(l=>l.reviewedAt>=dayStart())}
function deckName(id){return data.decks.find(d=>d.id===id)?.name||'Bộ thẻ'}
function streak(){let n=0,d=new Date(),days=new Set(data.logs.map(x=>new Date(x.reviewedAt).toDateString()));while(days.has(d.toDateString())){n++;d.setDate(d.getDate()-1)}return n}
function accuracy(){return today().length?Math.round(today().filter(x=>x.rating!=='again'&&x.correct!==false).length/today().length*100):0}
function getSelectedDeckIds(){const saved=data.studyPrefs.selectedDeckIds;if(saved===null||saved===undefined)return data.decks.map(d=>d.id);return saved.filter(id=>data.decks.some(d=>d.id===id))}
function deckCards(ids){return data.cards.filter(c=>ids.includes(c.deckId))}
function updateHeader(){
 const names={overview:'Trang chủ',cards:'Bộ thẻ của tôi',study:'Ôn tập',ai:'Tạo flashcard tự động',stats:'Thống kê',settings:'Cài đặt',profile:'Hồ sơ người dùng',pet:'Fire Spirit',music:'Nhạc nền & Note'};
 $('#page-title').textContent=names[page]||'ReMind';
 $('#date-label').textContent=new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
 $('#due-count').textContent=due().length;
 $('#streak-count').textContent=streak()+' ngày liên tiếp';
 $('#theme-toggle').textContent=data.theme==='dark'?'☀':'☾';
 document.documentElement.classList.toggle('dark',data.theme==='dark');
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
}
function go(p){page=p;showAnswer=false;$('#sidebar').classList.remove('open');render()}
function statCards(){
 return '<div class="stats-grid"><div class="stat"><div class="stat-icon">▤</div><label>Tổng flashcard</label><strong>'+data.cards.length.toLocaleString('vi-VN')+'</strong><small>'+data.decks.length+' bộ thẻ</small></div>'+
 '<div class="stat"><div class="stat-icon">◷</div><label>Đến hạn ôn tập</label><strong>'+due().length.toLocaleString('vi-VN')+'</strong><small>Thẻ cần ôn ngay</small></div>'+
 '<div class="stat"><div class="stat-icon">◎</div><label>Độ chính xác hôm nay</label><strong>'+accuracy()+'%</strong><small>'+today().length+' lượt đánh giá</small></div>'+
 '<div class="stat"><div class="stat-icon">🎓</div><label>Đã học vững</label><strong>'+data.cards.filter(c=>c.reps>=2).length.toLocaleString('vi-VN')+'</strong><small>Đã ôn ít nhất 2 lần</small></div></div>';
}
function chart(){
 const a=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));d.setHours(0,0,0,0);return{day:d.toLocaleDateString('vi-VN',{weekday:'short'}),v:data.logs.filter(l=>l.reviewedAt>=d.getTime()&&l.reviewedAt<d.getTime()+DAY).length}});
 const max=Math.max(1,...a.map(x=>x.v));
 return '<div class="bars">'+a.map(x=>'<div class="barwrap"><div class="bar" title="'+x.v+' lượt" style="height:'+Math.max(3,x.v/max*100)+'%"></div><small>'+x.day+'</small></div>').join('')+'</div>';
}
function subjectTiles(){
 return '<div class="subject-tiles">'+SUBJECTS.filter(s=>s.name!=='Khác'||data.decks.some(d=>d.subject==='Khác')).map(s=>{
  const count=data.decks.filter(d=>d.subject===s.name).length,active=activeSubject===s.name;
  return '<button class="subject-tile '+(active?'selected':'')+'" data-subject="'+esc(s.name)+'" style="--tile-bg:'+s.color+';--tile-ink:'+s.ink+'"><span class="subject-symbol">'+logoHtml(s.name)+'</span><b>'+esc(s.name)+'</b><small>'+count+' bộ thẻ</small></button>';
 }).join('')+'<button class="subject-tile add-subject" data-action="add-deck"><span class="subject-symbol">＋</span><b>Thêm bộ thẻ</b><small>Tạo môn học mới</small></button></div>';
}
function deckCard(d){
 const cards=data.cards.filter(c=>c.deckId===d.id),learned=cards.filter(c=>c.reps>=2).length,pct=cards.length?Math.round(learned/cards.length*100):0;
 return '<article class="deck-card-v2" style="--deck-color:'+esc(d.color)+'"><div class="deck-card-head"><div class="deck-art">'+logoHtml(d.subject,null,d.iconCustom?d.icon:null)+'</div><button class="kebab" data-edit-deck="'+d.id+'" title="Tùy chỉnh">⋮</button></div><div class="deck-title-line"><h3>'+esc(d.name)+'</h3><span class="subject-mini">'+esc(d.subject||'Khác')+'</span></div><p class="deck-count">'+cards.length+' thẻ · '+cards.filter(c=>c.dueAt<=now()).length+' đến hạn</p><div class="deck-progress"><div class="progress-track"><i style="width:'+pct+'%"></i></div><small>Đã học '+pct+'%</small></div><div class="deck-card-actions"><button class="text-btn" data-use-deck="'+d.id+'">Ôn bộ này →</button><button class="icon-btn" data-edit-deck="'+d.id+'" title="Chỉnh sửa bộ thẻ">✎</button></div></article>';
}
function modeTiles(){
 return '<div class="mode-tiles">'+MODES.map(m=>'<button class="mode-tile '+m.color+(data.studyPrefs.mode===m.id?' active':'')+'" data-mode="'+m.id+'"><span>'+m.icon+'</span><b>'+m.name+'</b><small>'+m.sub+'</small></button>').join('')+'</div>';
}
function deckSelection(){
 const ids=getSelectedDeckIds();
 return '<div class="session-deck-list"><div class="session-list-top"><b>Chọn bộ thẻ để ôn tập</b><button class="text-btn" id="select-all-decks">Chọn tất cả</button></div>'+
 data.decks.map(d=>'<div class="session-deck-row"><input type="checkbox" data-session-deck="'+d.id+'" '+(ids.includes(d.id)?'checked':'')+'><span class="mini-icon" style="background:'+subjectInfo(d.subject).color+'">'+logoHtml(d.subject,null,d.iconCustom?d.icon:null)+'</span><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ</small><button type="button" class="icon-btn" data-edit-deck="'+d.id+'" title="Thiết lập bộ thẻ">⚙</button></div>').join('')+
 '<button class="add-deck-inline" data-action="add-deck">＋ Thêm bộ thẻ</button></div>';
}
function studySettings(){
 const p=data.studyPrefs;
 return '<div class="panel session-settings"><h3>⚙ Tùy chỉnh ôn tập</h3><div class="form-row"><label>Dạng câu hỏi<select id="pref-mode">'+MODES.map(m=>'<option value="'+m.id+'" '+(p.mode===m.id?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></label><label>Số câu/thẻ<select id="pref-count">'+[5,10,15,20,30,40,50,100].map(n=>'<option value="'+n+'" '+(Number(p.questionCount)===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><div class="form-row"><label>Thứ tự<select id="pref-order"><option value="random" '+(p.order==='random'?'selected':'')+'>Trộn ngẫu nhiên</option><option value="deck" '+(p.order==='deck'?'selected':'')+'>Theo từng bộ thẻ</option><option value="due" '+(p.order==='due'?'selected':'')+'>Ưu tiên thẻ đến hạn</option></select></label><label class="check-setting"><input type="checkbox" id="pref-due" '+(p.dueOnly?'checked':'')+'> Chỉ ôn thẻ đến hạn</label></div><button class="primary-btn start-session" id="start-session">▶ Bắt đầu ôn tập</button></div>';
}
function autoCreatePanel(){
 return '<div class="panel ai-quick-panel"><div class="ai-panel-heading"><span>✦</span><div><b>Tạo flashcard tự động</b><small>Từ tài liệu, văn bản hoặc ảnh (không cần API)</small></div></div><div class="mini-drop" id="quick-file-drop"><b>⇧</b><strong>Kéo thả hoặc chọn file</strong><small>PDF, DOCX, TXT, MD, ảnh PNG/JPG (OCR)</small><button class="secondary-btn" data-go="ai">Chọn tài liệu</button></div><div class="ai-checks"><span>✓ Đọc thông minh</span><span>✓ Trích ý chính</span><span>✓ Tạo nhiều dạng câu hỏi</span></div><button class="primary-btn" data-go="ai" style="width:100%">✦ Mở công cụ tạo thẻ</button></div>';
}
function selectedDeckPanel(){
 const ids=getSelectedDeckIds(),d=data.decks.find(x=>x.id===ids[0]);
 if(!d)return '<div class="panel"><h3>Tùy chỉnh bộ thẻ</h3><p class="sub">Chọn một bộ thẻ để thiết lập.</p></div>';
 return '<div class="panel deck-custom-panel"><div class="panel-title"><span>☷</span><h3>Tùy chỉnh bộ thẻ</h3></div><div class="selected-deck-mini"><span class="deck-art small">'+logoHtml(d.subject,'',d.iconCustom?d.icon:null)+'</span><div><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ · '+esc(d.subject)+'</small></div><button class="icon-btn" data-edit-deck="'+d.id+'">✎</button></div><button class="setting-link" data-edit-deck="'+d.id+'">✎ Chỉnh sửa thông tin, màu, biểu tượng, ảnh bìa</button><button class="setting-link" data-go="cards">▤ Quản lý thẻ (thêm, sửa, xóa, chèn ảnh)</button><button class="setting-link" data-edit-deck="'+d.id+'">⚙ Thiết lập ôn tập riêng</button><button class="setting-link" data-go="cards">◇ Gắn thẻ tag và phân nhóm</button><button class="setting-link" id="merge-selected">⤨ Trộn với bộ thẻ khác</button></div>';
}
function overview(){
 const filtered=data.decks.filter(d=>activeSubject==='Tất cả'||d.subject===activeSubject);
 const recent=[...filtered].sort((a,b)=>(b.lastOpened||b.createdAt||0)-(a.lastOpened||a.createdAt||0)).slice(0,4);
 return '<div class="dashboard-layout"><div class="dash-main">'+
 '<section class="hero-banner"><div><div class="eyebrow">REMIND SMART LEARNING</div><h2>Ôn tập thông minh cùng ReMind</h2><p>Flashcard · Trắc nghiệm · Điền khuyết · Đúng / Sai · Trộn bộ thẻ</p></div><div class="hero-spark">✦</div></section>'+
 subjectTiles()+
 '<div class="section-head"><div><h3>▤ Bộ thẻ của tôi</h3><p>'+(activeSubject==='Tất cả'?'Tất cả môn học':esc(activeSubject))+' · '+filtered.length+' bộ thẻ</p></div><button class="text-btn" data-go="cards">Xem tất cả →</button></div>'+
 '<div class="deck-grid-v2">'+(recent.map(deckCard).join('')||'<div class="empty">Chưa có bộ thẻ cho môn học này.</div>')+'</div>'+
 '<div class="section-head"><div><h3>▶ Chọn chế độ ôn tập</h3><p>Học theo cách phù hợp với từng dạng kiến thức</p></div></div>'+modeTiles()+
 '<div class="section-head"><div><h3>▱ Ôn tập theo bộ thẻ</h3><p>Chọn một hoặc nhiều bộ để trộn chung trong một phiên</p></div></div>'+
 '<div class="session-builder">'+deckSelection()+studySettings()+'</div>'+
 '</div><aside class="dash-rail">'+autoCreatePanel()+selectedDeckPanel()+
 '<div class="panel progress-panel"><div class="panel-title"><span>▥</span><h3>Thống kê học tập</h3></div><div class="progress-summary"><div class="donut" style="--pct:'+Math.round(data.cards.filter(c=>c.reps>=2).length/Math.max(1,data.cards.length)*100)+'%"><b>'+Math.round(data.cards.filter(c=>c.reps>=2).length/Math.max(1,data.cards.length)*100)+'%</b></div><div><b>Tiến độ chung</b><small>'+data.cards.filter(c=>c.reps>=2).length+' / '+data.cards.length+' thẻ đã học vững</small></div></div><div class="today-line"><span>▦ Lịch ôn hôm nay</span><b>'+due().length+' thẻ</b></div></div>'+statCards()+
 '</aside></div>';
}
function pageHead(title,desc,action){return '<div class="page-head"><div><div class="eyebrow">YOUR LEARNING SPACE</div><h2>'+title+'</h2><p>'+desc+'</p></div>'+(action||'')+'</div>'}
function cardsPage(){
 const list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&((c.question+' '+c.answer+' '+c.tags.join(' ')).toLowerCase().includes(search.toLowerCase())));
 return pageHead('Thư viện flashcards','Quản lý bộ thẻ, hình ảnh và kiến thức của bạn.','<div class="toolbar-actions"><button class="secondary-btn" id="import-structured">⇧ Nhập đề có cấu trúc</button><button class="primary-btn" id="new-card">＋ Thêm flashcard</button></div>')+
 '<div class="toolbar"><input class="field search" id="card-search" placeholder="Tìm kiếm câu hỏi, đáp án, tag..." value="'+esc(search)+'"><select id="card-filter"><option value="all">Tất cả bộ thẻ</option>'+data.decks.map(d=>'<option value="'+d.id+'" '+(selectedDeck===d.id?'selected':'')+'>'+esc(d.name)+'</option>').join('')+'</select></div>'+
 '<div class="card-list-v2">'+(list.map(c=>'<article class="flash-row"><div class="flash-row-image">'+(c.image?'<img src="'+c.image+'" alt="">':logoHtml((data.decks.find(d=>d.id===c.deckId)||{}).subject||'Khác'))+'</div><div class="flash-row-body"><div class="meta">'+esc(deckName(c.deckId))+' · '+c.reps+' lượt ôn</div><h3>'+esc(c.question)+'</h3><p>'+esc(c.answer)+'</p><div class="tag-row">'+c.tags.map(t=>'<span>#'+esc(t)+'</span>').join('')+'</div></div><div class="flash-row-actions"><button class="icon-btn" data-study-card="'+c.id+'" title="Ôn thẻ">▶</button><button class="icon-btn" data-edit-card="'+c.id+'" title="Sửa thẻ">✎</button><button class="icon-btn" data-delete-card="'+c.id+'" title="Xóa thẻ">×</button></div></article>').join('')||'<div class="empty">Không có flashcard phù hợp.</div>')+'</div>'+
 '<div class="panel form-panel"><h3>Quản lý các bộ thẻ</h3><div class="deck-manage-list">'+data.decks.map(d=>'<div><span class="mini-icon" style="background:'+subjectInfo(d.subject).color+'">'+logoHtml(d.subject,null,d.iconCustom?d.icon:null)+'</span><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ</small><button class="icon-btn" data-edit-deck="'+d.id+'">⚙</button></div>').join('')+'</div><button class="secondary-btn" id="new-deck">＋ Tạo bộ thẻ mới</button></div>';
}
function aiPage(){
 return pageHead('Tạo flashcards tự động','Tạo thẻ từ file, văn bản hoặc ảnh. Không cần ChatGPT API.','<span class="pill">Offline · Free</span>')+
 '<div class="ai-layout"><div class="panel ai-panel-v2"><div class="ai-banner"><span>✦</span><div><b>ReMind Auto Flashcards</b><small>Đọc tài liệu, trích ý chính và gợi ý câu hỏi – đáp án.</small></div></div>'+
 '<div class="form-grid"><label>Môn học<select id="ai-subject">'+SUBJECTS.map(s=>'<option>'+esc(s.name)+'</option>').join('')+'</select></label><label>Lưu vào bộ thẻ<select id="ai-target-deck">'+data.decks.map(d=>'<option value="'+d.id+'">'+esc(d.name)+'</option>').join('')+'</select></label></div>'+
 '<div class="form-grid"><label>Số lượng thẻ<select id="ai-count">'+[5,10,15,20,30,40,50].map(n=>'<option '+(n===10?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Phương pháp tạo<select id="generator-mode"><option value="offline">Tự động offline – miễn phí</option><option value="ollama">AI mã nguồn mở – Ollama local</option></select></label></div>'+
 '<div class="mode-info" id="offline-info"><b>✦ Bộ máy offline thông minh</b><p>Tự nhận diện định nghĩa, tính chất, công thức, phản ứng, bảng và gạch đầu dòng. Nếu PDF là bản scan hoặc ảnh, ReMind dùng OCR tiếng Việt + tiếng Anh ngay trên máy. Câu hỏi có trích đoạn nguồn để kiểm tra trước khi lưu.</p></div>'+
 '<div class="ollama-box hidden" id="ollama-box"><div class="ollama-head"><div><b>AI cục bộ với Ollama</b><p>Model chạy trên máy; không gửi tài liệu tới dịch vụ đám mây.</p></div><span class="status-pill" id="ollama-status">Chưa kiểm tra</span></div><label>Model<input class="field" id="ollama-model" value="qwen2.5:1.5b"></label><div class="ollama-buttons"><button class="secondary-btn" id="check-ollama">↻ Kiểm tra</button><button class="secondary-btn" id="download-ollama">↓ Tải model</button></div><div class="progress-wrap hidden" id="ollama-progress-wrap"><div class="progress-label"><span id="ollama-progress-text">Đang tải...</span><span id="ollama-progress-percent">0%</span></div><div class="track"><div class="fill" id="ollama-progress-bar" style="width:0%"></div></div></div><p class="notice">Cần cài Ollama một lần từ <a href="https://ollama.com/download/windows" target="_blank" rel="noreferrer">ollama.com/download/windows</a>.</p></div>'+
 '<label>Nội dung tài liệu<textarea id="ai-text" class="ai-text" placeholder="Dán nội dung bài học hoặc đề cương vào đây..."></textarea></label><div class="file-picker-line"><button class="secondary-btn" id="choose-file">📎 Chọn PDF / DOCX / TXT / MD / CSV / ẢNH</button><span id="file-name" class="notice">Chưa chọn tài liệu</span></div>'+
 '<div class="ocr-progress hidden" id="ocr-progress"><span id="ocr-progress-text">Đang nhận diện chữ...</span><div class="track"><div class="fill" id="ocr-progress-bar" style="width:0%"></div></div></div>'+
 '<div class="error hidden" id="ai-error"></div><button class="primary-btn full-width" id="generate-ai">✦ Tạo flashcards</button><p class="notice">Ảnh/PDF scan: OCR chạy cục bộ, cần tải dữ liệu OCR lần đầu. Sau khi tải xong có thể dùng offline. Chữ viết tay hoặc ảnh mờ có thể nhận sai.</p></div>'+
 '<aside><div class="panel guide"><h3>Quy trình tạo thẻ</h3><div class="guide-row"><b>01 · Chọn tài liệu</b><small>PDF, Word, TXT, bảng, ảnh JPG/PNG.</small></div><div class="guide-row"><b>02 · Đọc & trích ý</b><small>OCR nếu file là ảnh hoặc PDF scan.</small></div><div class="guide-row"><b>03 · Duyệt thẻ</b><small>Kiểm tra nguồn, sửa đáp án rồi mới lưu.</small></div><div class="guide-row"><b>04 · Ôn tập</b><small>Thẻ mới sẽ nằm trong bộ thẻ đã chọn.</small></div></div><div class="panel guide"><h3>Hai chế độ</h3><p class="sub">Offline quy tắc: hoàn toàn miễn phí, không phải LLM. Ollama: dùng model mã nguồn mở local, cần tải model và có RAM phù hợp.</p></div></aside></div><div id="ai-results"></div>';
}
function statsPage(){
 const learned=data.cards.filter(c=>c.reps>=2).length,pct=Math.round(learned/Math.max(1,data.cards.length)*100);
 return pageHead('Thống kê học tập','Theo dõi sự tiến bộ theo từng môn và từng bộ thẻ.')+statCards()+
 '<div class="panel"><h3>Hoạt động 7 ngày</h3><p class="sub">Số lượt ôn tập theo ngày</p>'+chart()+'</div>'+
 '<div class="panel form-panel"><h3>Tiến độ theo bộ thẻ</h3>'+data.decks.map(d=>{const cards=data.cards.filter(c=>c.deckId===d.id),k=cards.filter(c=>c.reps>=2).length;return '<div class="deck-progress-row"><div class="meta"><span>'+esc(d.icon)+'</span><b>'+esc(d.name)+'</b><span>'+k+'/'+cards.length+' thẻ</span></div><div class="track"><div class="fill" style="width:'+(cards.length?k/cards.length*100:0)+'%;background:'+d.color+'"></div></div></div>'}).join('')+'</div>';
}
function settingsPage(){
 return pageHead('Cài đặt','Tùy chỉnh trải nghiệm và sao lưu dữ liệu.')+
 '<div class="settings"><div class="panel form-panel"><h3>Giới hạn thời gian theo dạng câu</h3><p class="sub">Nhập số giây, đặt 0 để tắt.</p>'+[{id:'tf',label:'Đúng/Sai'},{id:'select',label:'Chọn ý đúng / sai'},{id:'tf-matrix',label:'Đúng/Sai từng ý'},{id:'short-answer',label:'Trả lời ngắn'},{id:'mcq',label:'Trắc nghiệm'},{id:'cloze',label:'Điền khuyết'}].map(x=>'<div class="setting"><div class="copy"><b>'+x.label+'</b></div><input type="number" min="0" max="600" step="5" class="time-limit-input" data-time-limit="'+x.id+'" value="'+Number(data.studyPrefs.timeLimits[x.id]||0)+'"></div>').join('')+'</div><div class="panel form-panel"><h3>Trải nghiệm</h3><div class="setting"><div class="copy"><b>Giao diện tối</b><small>Giảm độ sáng khi học buổi tối</small></div><button class="secondary-btn" id="toggle-theme">'+(data.theme==='dark'?'Đang bật':'Đang tắt')+'</button></div><div class="setting"><div class="copy"><b>Mục tiêu ôn tập mỗi ngày</b><small>Số lượt đánh giá flashcard</small></div><select id="daily-goal">'+[10,15,20,30,40,50,75,100].map(n=>'<option '+(data.dailyGoal===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div></div>'+
 '<div class="panel form-panel"><h3>Dữ liệu & sao lưu</h3><p class="sub">Flashcards và ảnh lưu trên PC. Xuất bản sao lưu định kỳ để tránh mất dữ liệu.</p><div class="data-actions"><button class="secondary-btn" id="export">↓ Xuất bản sao lưu JSON</button><button class="secondary-btn" id="import-btn">↑ Nhập bản sao lưu JSON</button><input id="import-file" type="file" accept=".json" class="hidden"></div><p class="notice">'+data.decks.length+' bộ thẻ · '+data.cards.length+' flashcards · '+data.logs.length+' lượt ôn tập</p></div></div>';
}

/* ---------- Deck settings and visual identity ---------- */
function openDeckModal(deckId){
 const existing=data.decks.find(d=>d.id===deckId);
 const d=existing||{id:null,name:'',subject:'Hóa học',icon:'⚗️',color:'#239b78',description:'',settings:{dailyGoal:20,sessionLimit:20,order:'random'}};
 const subject=subjectInfo(d.subject);
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='editor-modal';
 modal.innerHTML='<div class="modal-card"><div class="modal-head"><div><div class="eyebrow">DECK CUSTOMIZATION</div><h2>'+(existing?'Tùy chỉnh bộ thẻ':'Tạo bộ thẻ mới')+'</h2></div><button class="icon-btn" id="close-modal">×</button></div>'+
 '<form id="deck-form"><label>Tên bộ thẻ<input class="field" id="deck-edit-name" maxlength="80" required value="'+esc(d.name)+'" placeholder="Ví dụ: Polymer – Hóa 12"></label>'+
 '<div class="form-grid"><label>Môn học<select id="deck-edit-subject">'+SUBJECTS.map(s=>'<option value="'+esc(s.name)+'" '+(d.subject===s.name?'selected':'')+'>'+s.icon+' '+esc(s.name)+'</option>').join('')+'</select></label><label>Màu chủ đạo<input type="color" class="field color-field" id="deck-edit-color" value="'+esc(d.color||subject.ink)+'"></label></div>'+
 '<label>Biểu tượng bộ thẻ</label><div class="icon-picker">'+ICONS.map(icon=>'<button type="button" class="icon-choice '+(icon===d.icon?'active':'')+'" data-icon-choice="'+esc(icon)+'">'+icon+'</button>').join('')+'</div>'+
 '<label>Mô tả<input class="field" id="deck-edit-description" maxlength="160" value="'+esc(d.description||'')+'" placeholder="Mô tả ngắn về nội dung bộ thẻ"></label>'+
 '<div class="form-grid"><label>Mục tiêu ôn mỗi ngày<input class="field" type="number" min="1" max="200" id="deck-daily-goal" value="'+Number(d.settings.dailyGoal||20)+'"></label><label>Số thẻ tối đa mỗi phiên<input class="field" type="number" min="1" max="200" id="deck-session-limit" value="'+Number(d.settings.sessionLimit||20)+'"></label></div>'+
 '<div class="form-grid"><label>Dạng ôn mặc định<select id="deck-review-mode">'+MODES.map(m=>'<option value="'+m.id+'" '+((d.settings.mode||'mixed')===m.id?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></label><label>Thứ tự mặc định<select id="deck-review-order"><option value="random" '+((d.settings.order||'random')==='random'?'selected':'')+'>Trộn ngẫu nhiên</option><option value="due" '+(d.settings.order==='due'?'selected':'')+'>Ưu tiên đến hạn</option><option value="deck" '+(d.settings.order==='deck'?'selected':'')+'>Theo thứ tự bộ thẻ</option></select></label></div>'+
 '<label class="check-setting"><input type="checkbox" id="deck-due-only" '+(d.settings.dueOnly?'checked':'')+'> Chỉ ôn thẻ đến hạn trong bộ này</label>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Hủy</button><button class="primary-btn">Lưu bộ thẻ</button></div></form></div>';
 document.body.appendChild(modal);let selectedIcon=d.icon||subject.icon,customIconSelected=false;
 modal.querySelectorAll('[data-icon-choice]').forEach(b=>b.onclick=()=>{selectedIcon=b.dataset.iconChoice;customIconSelected=true;modal.querySelectorAll('[data-icon-choice]').forEach(x=>x.classList.toggle('active',x===b))});
 modal.querySelector('#deck-edit-subject').onchange=e=>{if(!customIconSelected&&!d.iconCustom){selectedIcon=subjectInfo(e.target.value).icon;modal.querySelectorAll('[data-icon-choice]').forEach(x=>x.classList.toggle('active',x.dataset.iconChoice===selectedIcon))}};
 modal.querySelector('#close-modal').onclick=modal.querySelector('#cancel-modal').onclick=()=>modal.remove();
 modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
 modal.querySelector('#deck-form').onsubmit=e=>{
  e.preventDefault();
  const name=modal.querySelector('#deck-edit-name').value.trim(),sub=modal.querySelector('#deck-edit-subject').value;
  const obj={id:d.id||uid(),name,subject:sub,icon:selectedIcon,iconCustom:customIconSelected||(existing&&Boolean(d.iconCustom)),color:modal.querySelector('#deck-edit-color').value,description:modal.querySelector('#deck-edit-description').value.trim(),settings:{dailyGoal:Math.max(1,Number(modal.querySelector('#deck-daily-goal').value)||20),sessionLimit:Math.max(1,Number(modal.querySelector('#deck-session-limit').value)||20),mode:modal.querySelector('#deck-review-mode').value,order:modal.querySelector('#deck-review-order').value,dueOnly:modal.querySelector('#deck-due-only').checked},createdAt:d.createdAt||now()};
  if(existing){Object.assign(existing,obj)}else{data.decks.push(obj);data.studyPrefs.selectedDeckIds=[...getSelectedDeckIds(),obj.id]}
  save();modal.remove();render();notify(existing?'Đã cập nhật bộ thẻ.':'Đã tạo bộ thẻ mới.');
 };
}
function openCardModal(cardId){
 const existing=data.cards.find(c=>c.id===cardId);
 const c=existing||{question:'',answer:'',deckId:data.decks[0]?.id||'',tags:[],image:null,answerImage:null};
 pendingImage=c.image||null;pendingAnswerImage=c.answerImage||null;
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='editor-modal';
 const imageField=(key,label)=>'<div class="image-editor"><b>'+label+'</b><div class="image-preview" id="'+key+'-preview">'+((key==='question-image'?pendingImage:pendingAnswerImage)?'<img src="'+(key==='question-image'?pendingImage:pendingAnswerImage)+'">':'<span>＋</span>')+'</div><input class="field image-input" type="file" id="'+key+'-file" accept="image/png,image/jpeg,image/webp"><button type="button" class="text-btn" id="'+key+'-remove">Gỡ ảnh</button></div>';
 modal.innerHTML='<div class="modal-card large"><div class="modal-head"><div><div class="eyebrow">FLASHCARD EDITOR</div><h2>'+(existing?'Chỉnh sửa flashcard':'Thêm flashcard mới')+'</h2></div><button class="icon-btn" id="close-modal">×</button></div>'+
 '<form id="card-form"><label>Bộ thẻ<select class="field" id="edit-card-deck">'+data.decks.map(d=>'<option value="'+d.id+'" '+(c.deckId===d.id?'selected':'')+'>'+esc(d.icon)+' '+esc(d.name)+'</option>').join('')+'</select></label>'+
 '<label>Mặt trước – Câu hỏi<textarea class="field" id="edit-card-question" rows="3" required>'+esc(c.question)+'</textarea></label>'+
 '<label>Mặt sau – Đáp án<textarea class="field" id="edit-card-answer" rows="4" required>'+esc(c.answer)+'</textarea></label>'+
 '<label>Tags (ngăn cách bằng dấu phẩy)<input class="field" id="edit-card-tags" value="'+esc((c.tags||[]).join(', '))+'"></label>'+
 '<div class="form-grid">'+imageField('question-image','Ảnh ở mặt trước')+imageField('answer-image','Ảnh ở mặt sau')+'</div>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Hủy</button><button class="primary-btn">Lưu flashcard</button></div></form></div>';
 document.body.appendChild(modal);
 const close=()=>{modal.remove();pendingImage=null;pendingAnswerImage=null};
 modal.querySelector('#close-modal').onclick=modal.querySelector('#cancel-modal').onclick=close;
 modal.addEventListener('click',e=>{if(e.target===modal)close()});
 const bindImage=(prefix,which)=>{
  const file=modal.querySelector('#'+prefix+'-file'),preview=modal.querySelector('#'+prefix+'-preview'),remove=modal.querySelector('#'+prefix+'-remove');
  file.onchange=async()=>{const f=file.files[0];if(!f)return;try{const uri=await compressImage(f);if(which==='front')pendingImage=uri;else pendingAnswerImage=uri;preview.innerHTML='<img src="'+uri+'">'}catch(err){notify(err.message)}};
  remove.onclick=()=>{if(which==='front')pendingImage=null;else pendingAnswerImage=null;preview.innerHTML='<span>＋</span>';file.value=''};
 };
 bindImage('question-image','front');bindImage('answer-image','back');
 modal.querySelector('#card-form').onsubmit=e=>{
  e.preventDefault();
  const obj={id:c.id||uid(),deckId:modal.querySelector('#edit-card-deck').value,question:modal.querySelector('#edit-card-question').value.trim(),answer:modal.querySelector('#edit-card-answer').value.trim(),tags:modal.querySelector('#edit-card-tags').value.split(',').map(x=>x.trim()).filter(Boolean),image:pendingImage,answerImage:pendingAnswerImage,createdAt:c.createdAt||now(),dueAt:c.dueAt||now(),interval:c.interval||0,ease:c.ease||2.5,reps:c.reps||0,lapses:c.lapses||0};
  if(existing)Object.assign(existing,obj);else data.cards.unshift(obj);
  save();close();render();notify(existing?'Đã cập nhật flashcard.':'Đã thêm flashcard.');
 };
}
async function compressImage(file){
 if(!file.type.startsWith('image/'))throw new Error('Tệp đã chọn không phải hình ảnh.');
 if(file.size>15*1024*1024)throw new Error('Ảnh quá lớn. Hãy chọn ảnh nhỏ hơn 15 MB.');
 const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(new Error('Không đọc được ảnh.'));r.readAsDataURL(file)});
 const img=await new Promise((resolve,reject)=>{const x=new Image();x.onload=()=>resolve(x);x.onerror=()=>reject(new Error('Ảnh không hợp lệ.'));x.src=url});
 const max=1200,ratio=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
 return canvas.toDataURL('image/jpeg',.78);
}

/* ---------- Study-session engine ---------- */
function shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startSession(preferredDeckId){
 let ids=preferredDeckId?[preferredDeckId]:getSelectedDeckIds();
 if(!ids.length){notify('Hãy chọn ít nhất một bộ thẻ để bắt đầu.');return;}
 let list=deckCards(ids);
 const p=data.studyPrefs;
 const singleDeck=preferredDeckId?data.decks.find(d=>d.id===preferredDeckId):null;
 const reviewSettings=singleDeck?singleDeck.settings:p;
 if(reviewSettings.dueOnly||(!singleDeck&&p.dueOnly)){const d=list.filter(c=>c.dueAt<=now());if(d.length)list=d;else notify('Không có thẻ đến hạn trong bộ đã chọn. Đang chuyển sang toàn bộ thẻ.')}
 if(reviewSettings.order==='due')list.sort((a,b)=>(a.dueAt||0)-(b.dueAt||0));
 else if(reviewSettings.order==='random')list=shuffle(list);
 else list.sort((a,b)=>ids.indexOf(a.deckId)-ids.indexOf(b.deckId));
 const count=singleDeck?Number(singleDeck.settings.sessionLimit||p.questionCount):Number(p.questionCount||20);
 list=list.slice(0,Math.max(1,count));
 if(!list.length){notify('Bộ thẻ này chưa có flashcard.');return}
 session={cards:list.map(c=>c.id),index:0,mode:reviewSettings.mode||p.mode||'mixed',correct:0,wrong:0,done:0,reviewed:0,startedAt:now(),rewarded:false};
 studyIndex=0;showAnswer=false;quizState=null;beginQuestionTimer();go('study');
}
const getCurrentCard=()=>session?.cards?.length?data.cards.find(c=>c.id===session.cards[session.index]):null;
function actualMode(){const c=getCurrentCard();if(session.mode==='mixed'&&c?.questionType)return c.questionType==='tf-single'?'tf':c.questionType;if(session.mode!=='mixed')return session.mode;return ['flashcard','mcq','cloze','tf','select-correct','select-wrong','tf-matrix','short-answer'][session.index%8]}
function makeQuiz(card,mode){
 const pool=data.cards.filter(c=>c.id!==card.id&&c.deckId===card.deckId&&c.answer!==card.answer);
 if(['select-correct','select-wrong','tf-matrix'].includes(mode))return {mode,question:card.question,statements:Array.isArray(card.statements)?card.statements:[]};
 if(mode==='short-answer')return {mode,question:card.question,correct:String(card.shortAnswer??card.answer??'').trim()};
 if(mode==='mcq'){
  const distractors=shuffle(pool).slice(0,3).map(c=>c.answer);
  const choices=shuffle([card.answer,...distractors]).filter((v,i,a)=>a.indexOf(v)===i);
  return {mode,question:card.question,choices:choices.length>1?choices:[card.answer,'Không đủ dữ liệu để tạo đáp án nhiễu','Hãy tự đối chiếu tài liệu'],correct:card.answer};
 }
 if(mode==='tf'){
  if(card.questionType==='tf-single'){const correct=card.correctAnswer||(['Đúng','Sai'].includes(card.answer)?card.answer:'Chưa có đáp án');return {mode,question:card.question,statement:card.question,correct,isTrue:correct==='Đúng',correctAnswer:card.answer};}
  const falseAnswer=shuffle(pool)[0]?.answer||'Thông tin này không được nêu trong thẻ gốc.';
  const isTrue=Math.random()>=.5;
  return {mode,question:card.question,statement:isTrue?card.answer:falseAnswer,correct:isTrue?'Đúng':'Sai',isTrue,correctAnswer:card.answer};
 }
 if(mode==='cloze'){
  const words=card.answer.match(/[\p{L}\d][\p{L}\d-]{2,}/gu)||[];
  const candidates=words.filter(w=>w.length>=4&&!/^(trong|được|không|chất|phản|ứng|những|thành|phần|hoặc|với|của)$/i.test(w));
  const token=candidates.sort((a,b)=>b.length-a.length)[0];
  if(!token)return {mode,question:card.question,blank:card.answer,correct:card.answer,full:card.answer};
  return {mode,question:card.question,blank:card.answer.replace(token,'________'),correct:token,full:card.answer};
 }
 return {mode,question:card.question};
}
function renderStudy(){
 if(!session)return '<div class="empty"><h3>Chưa có phiên ôn tập</h3><button class="primary-btn" data-go="overview">Chọn bộ thẻ để ôn</button></div>';
 if(session.index>=session.cards.length)return renderSessionSummary();
 const card=getCurrentCard();if(!card){session.index++;return renderStudy()}
 const mode=actualMode();if(mode!=='flashcard'&&!quizState)quizState=makeQuiz(card,mode);const q=quizState||makeQuiz(card,mode);
 const progress=Math.round(session.index/session.cards.length*100);
 const photo=(!showAnswer||mode!=='flashcard')&&card.image?'<img class="study-image" src="'+card.image+'" alt="Ảnh câu hỏi">':'';
 const answerPhoto=showAnswer&&card.answerImage?'<img class="study-image" src="'+card.answerImage+'" alt="Ảnh đáp án">':'';
 let body='';
 if(mode==='flashcard'){
  body='<div class="flashcard-v2"><div class="flash-top"><span class="card-label">FLASHCARD</span><span class="meta">'+esc(deckName(card.deckId))+'</span></div><div class="flash-body">'+(!showAnswer?photo:'')+'<h2>'+esc(showAnswer?card.answer:card.question)+'</h2>'+(showAnswer?answerPhoto:'')+'</div><div class="flash-foot"><span>'+(showAnswer?'Bạn nhớ được đến đâu?':'Hãy tự trả lời trước khi lật thẻ')+'</span><button class="primary-btn" id="flip-card">'+(showAnswer?'Quay lại câu hỏi':'Hiện đáp án')+' ↻</button></div></div>'+
  (showAnswer?'<div class="rating-grid"><button class="rate again" data-review="again">Again<small>10 phút</small></button><button class="rate hard" data-review="hard">Hard<small>1 ngày</small></button><button class="rate good" data-review="good">Good<small>3 ngày</small></button><button class="rate easy" data-review="easy">Easy<small>4 ngày</small></button></div>':'');
 }else if(mode==='mcq'){
  body='<div class="quiz-card">'+photo+'<span class="card-label">TRẮC NGHIỆM · CHỌN 1 ĐÁP ÁN</span><h2>'+esc(q.question)+'</h2><div class="choice-list">'+q.choices.map((x,i)=>'<button class="choice '+(quizState?(x===q.correct?'correct':x===quizState.selected?'incorrect':''):'')+'" data-choice="'+i+'" '+(quizState?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+esc(x)+'</button>').join('')+'</div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác!':'✕ Chưa chính xác.')+' <small>Đáp án: '+esc(q.correct)+'</small></div>':'')+'</div>';
 }else if(mode==='cloze'){
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐIỀN KHUYẾT · LÍ THUYẾT</span><h2>'+esc(q.question)+'</h2><div class="cloze-text">'+esc(q.blank).replace('________','<span class="blank-slot">________</span>')+'</div><input class="field cloze-input" id="cloze-answer" placeholder="Nhập từ hoặc cụm từ còn thiếu..." '+(quizState?'disabled':'')+'>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác!':'✕ Đáp án: '+esc(q.correct))+'<small>Đầy đủ: '+esc(q.full)+'</small></div>':'<button class="primary-btn" id="check-cloze">Kiểm tra đáp án</button>')+'</div>';
 }else if(mode==='select-correct'||mode==='select-wrong'){
  const selected=quizState?.selected||[];
  body='<div class="quiz-card">'+photo+'<span class="card-label">'+(mode==='select-correct'?'CHỌN CÁC Ý ĐÚNG':'CHỌN CÁC Ý SAI')+'</span><h2>'+esc(card.question)+'</h2><div class="structured-options">'+(q.statements||[]).map((st,i)=>'<label class="structured-option"><input type="checkbox" data-multi-choice="'+i+'" '+(selected.includes(i)?'checked':'')+' '+(quizState?.checked?'disabled':'')+'><span><b>'+String.fromCharCode(65+i)+'.</b> '+esc(st.text)+'</span></label>').join('')+'</div>'+(quizState?.checked?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác!':'✕ Chưa chính xác.')+'<small>Đáp án: '+(q.statements||[]).map((st,i)=>st.correct===(mode==='select-correct')?String.fromCharCode(65+i):null).filter(Boolean).join(', ')+'</small></div>':'<button class="primary-btn" id="check-multi">Kiểm tra đáp án</button>')+'</div>';
 }else if(mode==='tf-matrix'){
  const answers=quizState?.answers||{};
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐÚNG / SAI TỪNG NHẬN ĐỊNH</span><h2>'+esc(card.question)+'</h2><div class="matrix-statements">'+(q.statements||[]).map((st,i)=>'<div class="matrix-row"><div><b>'+String.fromCharCode(65+i)+'.</b> '+esc(st.text)+'</div><div class="matrix-actions"><button class="tf-btn true '+(answers[i]===true?'selected':'')+'" data-matrix="'+i+'" data-value="true" '+(quizState?.checked?'disabled':'')+'>Đúng</button><button class="tf-btn false '+(answers[i]===false?'selected':'')+'" data-matrix="'+i+'" data-value="false" '+(quizState?.checked?'disabled':'')+'>Sai</button></div></div>').join('')+'</div>'+(quizState?.checked?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác toàn bộ!':'✕ Có nhận định chưa chính xác.')+'<small>Đáp án: '+(q.statements||[]).map((st,i)=>String.fromCharCode(65+i)+'. '+(st.correct?'Đúng':'Sai')).join(' · ')+'</small></div>':'<button class="primary-btn" id="check-matrix">Chấm 4 nhận định</button>')+'</div>';
 }else if(mode==='short-answer'){
  const val=quizState?.selected||'';
  body='<div class="quiz-card">'+photo+'<span class="card-label">TRẢ LỜI NGẮN · ĐÁP SỐ</span><h2>'+esc(card.question)+'</h2><div class="short-answer-box"><div class="answer-slots">'+[0,1,2,3].map(i=>'<span>'+(val[i]||'＿')+'</span>').join('')+'</div><input class="field short-answer-input" id="short-answer-input" maxlength="4" inputmode="decimal" autocomplete="off" placeholder="Nhập đúng 4 ký tự" value="'+esc(val)+'" '+(quizState?.checked?'disabled':'')+'><small>Chỉ nhập số, dấu âm và dấu thập phân · Tối đa 4 ký tự</small></div>'+(quizState?.checked?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác!':'✕ Đáp án: '+esc(q.correct))+'</div>':'<button class="primary-btn" id="check-short">Kiểm tra đáp án</button>')+'</div>';
 }else{
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐÚNG / SAI · LÍ THUYẾT</span><h2>'+esc(q.question)+'</h2><div class="statement-box">'+esc(q.statement)+'</div><div class="tf-actions"><button class="tf-btn true" data-tf="Đúng" '+(quizState?'disabled':'')+'>✓ Đúng</button><button class="tf-btn false" data-tf="Sai" '+(quizState?'disabled':'')+'>✕ Sai</button></div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác!':'✕ Nhận định '+q.correct+'.')+'<small>Kiến thức đúng: '+esc(card.answer)+'</small></div>':'')+'</div>';
 }
 return pageHead('Phiên ôn tập','Bộ thẻ đã chọn · '+(session.index+1)+' / '+session.cards.length,'<button class="secondary-btn" id="end-session">Kết thúc</button>')+
 '<div class="session-progress"><div class="progress-track"><i style="width:'+progress+'%"></i></div><span>'+session.correct+' đúng · '+session.wrong+' sai</span></div>'+(secondsLeft>0?'<div class="question-timer" id="question-timer">⏱ Còn '+secondsLeft+' giây</div>':'')+'\n <div class="study-focus"><div class="study-focus-main">'+body+
 (mode!=='flashcard'&&quizState?'<button class="primary-btn next-question" id="next-question">Câu tiếp theo →</button>':'')+
 '<div class="controls"><button class="secondary-btn" id="skip-question">Bỏ qua câu này →</button><small>Dạng: '+({flashcard:'Flashcard',mcq:'Nhiều lựa chọn',cloze:'Điền khuyết',tf:'Đúng / Sai'}[mode])+'</small></div></div>'+
 '<aside class="panel study-side"><h3>Tiến độ phiên học</h3><div class="study-score"><b>'+session.correct+'</b><small>Đúng</small><b>'+session.wrong+'</b><small>Sai</small></div><div class="guide-row"><b>'+esc(deckName(card.deckId))+'</b><small>'+esc(card.tags.join(' · '))+'</small></div><button class="text-btn" id="shuffle-remaining">⤨ Trộn phần còn lại</button></aside></div>';
}
function completeSessionRewards(){if(!session||session.rewarded)return;session.rewarded=true;const f=data.fireSpirit,preset={light:{minutes:15,questions:10},medium:{minutes:30,questions:20},hard:{minutes:60,questions:40},deep:{minutes:90,questions:60}}[data.fireSpirit.goalPreset]||{minutes:30,questions:20};const todayKey=new Date().toLocaleDateString('en-CA');let progress=data.fireSpirit.dailyProgress;if(!progress||progress.date!==todayKey)progress={date:todayKey,questions:0,seconds:0};progress.questions+=Number(session.reviewed||0);progress.seconds+=Math.max(0,Math.floor((now()-session.startedAt)/1000));f.dailyProgress=progress;const achieved=progress.questions>=preset.questions||progress.seconds>=preset.minutes*60;if(achieved&&f.lastGoalDate!==todayKey){if(f.lastGoalDate){const prev=new Date(f.lastGoalDate+'T00:00:00'),cur=new Date(todayKey+'T00:00:00'),gap=Math.round((cur-prev)/DAY)-1;for(let n=0;n<gap;n++){if(f.inventory.fireCharm>0)f.inventory.fireCharm--;else{f.memorials.push({name:f.pet.name,species:f.pet.species,streak:f.streak,endedAt:now()});f.streak=0;break;}}}f.streak=(f.streak||0)+1;f.bestStreak=Math.max(f.bestStreak||0,f.streak);f.lastGoalDate=todayKey;data.profile.xp=(data.profile.xp||0)+25+Math.min(50,progress.questions);data.profile.level=Math.max(1,Math.floor(data.profile.xp/100)+1);f.coins=(f.coins||0)+10;f.pet.stage=f.streak>=30?'adult':f.streak>=10?'teen':f.streak>=3?'cub':'ember';save();notify('Hoàn thành mục tiêu! +XP, +10 Flame Coin và chuỗi '+f.streak+' ngày.');}}
function renderSessionSummary(){
 completeSessionRewards();
 const total=session.correct+session.wrong,pct=total?Math.round(session.correct/total*100):0;
 return '<div class="session-summary"><div class="summary-icon">🎉</div><div class="eyebrow">SESSION COMPLETED</div><h2>Hoàn thành phiên ôn tập!</h2><p>Bạn đã hoàn thành '+session.done+' thẻ.</p><div class="summary-stats"><div><b>'+session.correct+'</b><small>Đúng</small></div><div><b>'+session.wrong+'</b><small>Sai</small></div><div><b>'+pct+'%</b><small>Chính xác</small></div></div><button class="primary-btn" id="repeat-session">↻ Ôn tập lại</button> <button class="secondary-btn" data-go="overview">Về trang chủ</button></div>';
}
function schedule(card,rating){
 let interval=Number(card.interval||0),ease=Number(card.ease||2.5);
 if(rating==='again'){interval=10/1440;card.reps=0;card.lapses=(card.lapses||0)+1;ease=Math.max(1.3,ease-.2)}
 else if(rating==='hard'){interval=Math.max(1,interval===0?1:interval*1.2);ease=Math.max(1.3,ease-.15);card.reps=(card.reps||0)+1}
 else if(rating==='good'){interval=interval===0?1:interval===1?3:interval*ease;card.reps=(card.reps||0)+1}
 else{interval=interval===0?4:interval===1?5:interval*ease*1.3;ease=Math.min(3,ease+.15);card.reps=(card.reps||0)+1}
 card.interval=Math.min(365,Math.max(10/1440,interval));card.ease=ease;card.dueAt=now()+interval*DAY;card.lastReviewed=now();
}
function logAnswer(card,rating,correct){
 data.logs.push({id:uid(),cardId:card.id,rating,correct,reviewedAt:now()});
 if(correct===true)session.correct++;else if(correct===false)session.wrong++;
 session.done++;session.reviewed=(session.reviewed||0)+1;save();
}
function nextQuestion(){if(questionTimer){clearInterval(questionTimer);questionTimer=null;}session.index++;showAnswer=false;quizState=null;beginQuestionTimer();render()}
function beginQuestionTimer(){if(questionTimer)clearInterval(questionTimer);secondsLeft=0;if(!session||session.index>=session.cards.length)return;const mode=actualMode(),key=(mode==='select-correct'||mode==='select-wrong')?'select':mode,limit=Number(data.studyPrefs.timeLimits[key]||0);secondsLeft=limit;if(!limit)return;questionTimer=setInterval(()=>{secondsLeft=Math.max(0,secondsLeft-1);const node=$('#question-timer');if(node)node.textContent='⏱ Còn '+secondsLeft+' giây';if(secondsLeft===0){clearInterval(questionTimer);questionTimer=null;if(!quizState){const card=getCurrentCard();if(card){schedule(card,'again');logAnswer(card,'again',false);}notify('Hết thời gian! Câu trả lời đã được khóa.');setTimeout(nextQuestion,700);}}},1000)}
function chooseQuizAnswer(answer){
 const card=getCurrentCard(),q=quizState||makeQuiz(card,actualMode());let isCorrect=false;
 if(q.mode==='mcq'||q.mode==='tf')isCorrect=answer===q.correct;
 else if(q.mode==='cloze')isCorrect=normalizeAnswer(answer)===normalizeAnswer(q.correct);
 else if(q.mode==='short-answer')isCorrect=normalizeNumeric(answer)===normalizeNumeric(q.correct);
 else if(q.mode==='select-correct'||q.mode==='select-wrong'){const expected=(q.statements||[]).map((s,i)=>s.correct===(q.mode==='select-correct')?i:null).filter(x=>x!==null);isCorrect=expected.length===answer.length&&expected.every(x=>answer.includes(x));}
 else if(q.mode==='tf-matrix')isCorrect=(q.statements||[]).every((s,i)=>answer[i]===Boolean(s.correct));
 quizState={...q,selected:answer,answers:q.mode==='tf-matrix'?answer:undefined,isCorrect,checked:true};schedule(card,isCorrect?'good':'again');logAnswer(card,isCorrect?'good':'again',isCorrect);render();
}
function normalizeNumeric(v){return String(v??'').trim().replace(/,/g,'.').replace(/−/g,'-').replace(/\s+/g,'');}
function normalizeAnswer(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]/g,'').toLowerCase()}
function recordFlashcardReview(rating){const card=getCurrentCard();if(!card)return;schedule(card,rating);logAnswer(card,rating,rating!=='again');nextQuestion()}
function startAgain(){const ids=session.cards;const mode=session.mode;session={cards:ids.slice(),index:0,mode,correct:0,wrong:0,done:0,reviewed:0,startedAt:now(),rewarded:false};quizState=null;showAnswer=false;render()}

/* ---------- CRUD, AI creation and persistence ---------- */
function parseStructuredQuestions(raw,deckId){
 const lines=String(raw||'').replace(/\r/g,'').split('\n'),out=[];let i=0;const clean=s=>String(s||'').trim(),isNum=s=>/^-?\d+(?:[,.]\d+)?$/.test(clean(s));
 while(i<lines.length){const line=clean(lines[i]);if(!line){i++;continue;}
  if(line.startsWith('*')){const rawHeader=line.slice(1).trim(),inline=rawHeader.match(/^(.+?)\s+-\s*(-?\d+(?:[,.]\d+)?)$/);if(inline){const question=inline[1].trim(),answer=inline[2];out.push({id:uid(),deckId,question,answer,shortAnswer:answer,questionType:'short-answer',tags:['Trả lời ngắn'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});i++;continue;}const question=rawHeader;i++;const statements=[];while(i<lines.length&&clean(lines[i])){const m=clean(lines[i]).match(/^([+-])\s*(.+)$/);if(!m)break;statements.push({text:m[2].trim(),correct:m[1]==='+'});i++;}
   if(statements.length===1&&isNum(statements[0].text)){const answer=statements[0].text;out.push({id:uid(),deckId,question,answer,shortAnswer:answer,questionType:'short-answer',tags:['Trả lời ngắn'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});}
   else if(statements.length>=2)out.push({id:uid(),deckId,question,answer:statements.map((s,j)=>String.fromCharCode(65+j)+'. '+(s.correct?'Đúng':'Sai')).join(' · '),statements,questionType:'tf-matrix',tags:['Đúng/Sai từng ý'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});continue;
  }
  if(/(chọn các ý đúng|chọn các ý sai)/i.test(line)){const question=line.replace(/^câu\s*\d*\s*[:.]\s*/i,'').trim(),mode=/chọn các ý sai/i.test(question)?'select-wrong':'select-correct',statements=[];i++;while(i<lines.length&&clean(lines[i])){const m=clean(lines[i]).match(/^([+-])\s*(.+)$/);if(!m)break;statements.push({text:m[2].trim(),correct:m[1]==='+'});i++;}if(statements.length>=2)out.push({id:uid(),deckId,question,answer:statements.map((s,j)=>String.fromCharCode(65+j)+'. '+(s.correct?'Đúng':'Sai')).join(' · '),statements,questionType:mode,tags:[mode],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});continue;}
  if(line.startsWith('-')&&line.length>2){const question=line.slice(1).trim();let answer='';if(i+1<lines.length){const m=clean(lines[i+1]).match(/^đáp án\s*[:：]\s*(đúng|sai)$/i);if(m){answer=m[1].toLowerCase()==='đúng'?'Đúng':'Sai';i++;}}out.push({id:uid(),deckId,question,answer:answer||'Chưa nhập đáp án',correctAnswer:answer||'Đúng',questionType:'tf-single',tags:['Đúng/Sai'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});}
  i++;
 }return out;
}
function openStructuredImport(){const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='editor-modal';modal.innerHTML='<div class="modal-card"><div class="modal-head"><div><div class="eyebrow">STRUCTURED QUESTION IMPORT</div><h2>Nhập đề theo cú pháp ReMind</h2></div><button class="icon-btn" id="close-structured">×</button></div><label>Bộ thẻ đích<select id="structured-deck">'+data.decks.map(d=>'<option value="'+d.id+'">'+esc(d.name)+'</option>').join('')+'</select></label><label>Dán nội dung đề<textarea class="field" id="structured-text" rows="14" placeholder="*Xét các nhận định sau\n- Ý sai\n+ Ý đúng\n- Ý sai\n+ Ý đúng\n\nCâu 2: Chọn các ý ĐÚNG\n- Ý sai\n+ Ý đúng\n\n*Tính đáp số\n-4,5"></textarea></label><p class="sub">Dấu + là ý đúng; dấu - là ý sai. Một dòng đáp số số học sau dấu * được nhận diện là trả lời ngắn.</p><div class="modal-actions"><button class="secondary-btn" id="cancel-structured">Hủy</button><button class="primary-btn" id="parse-structured">Phân tích và nhập</button></div></div>';document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelector('#close-structured').onclick=modal.querySelector('#cancel-structured').onclick=close;modal.querySelector('#parse-structured').onclick=()=>{const cards=parseStructuredQuestions($('#structured-text').value,$('#structured-deck').value);if(!cards.length){notify('Không nhận diện được câu hỏi. Hãy kiểm tra cú pháp và dòng trống phân cách.');return;}data.cards.unshift(...cards);save();close();render();notify('Đã nhập '+cards.length+' câu hỏi.');};}

function addCard(q,a,deckId,tags,image=null,answerImage=null){
 if(!q.trim()||!a.trim()||!deckId)return;
 data.cards.unshift({id:uid(),deckId,question:q.trim(),answer:a.trim(),tags,image,answerImage,createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});
 save();
}
function deleteCard(id){if(confirm('Xóa flashcard này?')){data.cards=data.cards.filter(c=>c.id!==id);save();render()}}
function exportData(){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='ReMind-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);
}
function importData(file){
 if(!file)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.cards)||!Array.isArray(d.decks))throw Error();data=Object.assign({},seed,d);data.studyPrefs=Object.assign({},seed.studyPrefs,d.studyPrefs||{});save();render();notify('Đã nhập bản sao lưu.')}catch{notify('Tệp sao lưu không hợp lệ.')}};r.readAsText(file);
}
async function makeAI(){
 const text=$('#ai-text').value.trim(),mode=$('#generator-mode').value,subject=$('#ai-subject').value,count=Number($('#ai-count').value);
 const err=$('#ai-error'),btn=$('#generate-ai');err.classList.add('hidden');
 if(text.length<30){err.textContent='Hãy nhập nội dung hoặc chọn tài liệu có ít nhất 30 ký tự.';err.classList.remove('hidden');return}
 btn.disabled=true;btn.textContent=mode==='offline'?'Đang phân tích tài liệu offline...':'AI local đang phân tích...';
 try{
  let result;
  if(mode==='offline'){
   result=await window.remindAPI.generateOffline({text,subject,count});
   if(!result.cards?.length)throw new Error('Chưa trích được ý phù hợp. Hãy thử file có chữ rõ, tiêu đề, bảng hoặc gạch đầu dòng.');
  }else{
   const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b';
   const status=await window.remindAPI.checkOllama();
   const found=(status.models||[]).some(m=>m.name===model||m.name.startsWith(model+':'));
   if(!found)throw new Error('Chưa tìm thấy model '+model+'. Hãy tải model trước.');
   result=await window.remindAPI.generateWithOllama({text,subject,count,model});
   if(!result.cards?.length)throw new Error('Model không tạo được thẻ. Hãy thử giảm số lượng hoặc đổi model lớn hơn.');
  }
  draft=result.cards||[];showDraft();notify('Đã tạo '+draft.length+' flashcard. Hãy kiểm tra nguồn trước khi lưu.');
 }catch(e){err.textContent=e.message||'Không thể tạo flashcard.';err.classList.remove('hidden')}
 finally{btn.disabled=false;btn.textContent='✦ Tạo flashcards'}
}
function showDraft(){
 const root=$('#ai-results');
 root.innerHTML=draft.length?'<div class="panel form-panel"><div class="panel-title"><h3>Duyệt flashcards ('+draft.length+')</h3><button class="primary-btn" id="save-ai">✓ Lưu tất cả</button></div>'+draft.map((c,i)=>'<div class="ai-result"><div class="number">'+(i+1)+'</div><div class="fields"><label>Câu hỏi<input class="field" data-q="'+i+'" value="'+esc(c.question)+'"></label><label>Đáp án<textarea class="field" rows="2" data-a="'+i+'">'+esc(c.answer)+'</textarea></label>'+(c.source?'<p class="notice"><b>Nguồn:</b> '+esc(c.source)+'</p>':'')+'</div></div>').join('')+'</div>':'';
 const b=$('#save-ai');
 if(b)b.onclick=()=>{
  const deckId=$('#ai-target-deck').value||data.decks.find(d=>d.subject=== $('#ai-subject').value)?.id||data.decks[0]?.id;
  draft=draft.map((c,i)=>({...c,question:$('[data-q="'+i+'"]').value,answer:$('[data-a="'+i+'"]').value}));
  draft.forEach(c=>addCard(c.question,c.answer,deckId,c.tags||[]));
  notify('Đã lưu '+draft.length+' flashcard.');draft=[];go('cards');
 };
}

/* Ollama setup helpers */
async function checkOllamaUI(){
 const status=$('#ollama-status'),err=$('#ai-error');status.textContent='Đang kiểm tra...';status.className='status-pill';
 try{const result=await window.remindAPI.checkOllama(),model=$('#ollama-model').value.trim()||'qwen2.5:1.5b',found=(result.models||[]).some(m=>m.name===model||m.name.startsWith(model+':'));status.textContent=found?'Đã kết nối · Có model':'Đã kết nối · Chưa có model';status.className='status-pill '+(found?'good':'warn');}
 catch(e){status.textContent='Chưa kết nối';status.className='status-pill bad';err.textContent=e.message;err.classList.remove('hidden')}
}
async function downloadOllamaUI(){
 const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b',btn=$('#download-ollama'),err=$('#ai-error');btn.disabled=true;err.classList.add('hidden');$('#ollama-progress-wrap').classList.remove('hidden');
 try{await window.remindAPI.pullOllamaModel(model);$('#ollama-progress-text').textContent='Đã tải model';$('#ollama-progress-percent').textContent='100%';$('#ollama-progress-bar').style.width='100%';await checkOllamaUI();notify('Đã tải model '+model)}
 catch(e){err.textContent=e.message;err.classList.remove('hidden')}
 finally{btn.disabled=false}
}
function updateOllamaProgress(p){
 const wrap=$('#ollama-progress-wrap');if(!wrap)return;wrap.classList.remove('hidden');
 const pct=p.total>0?Math.min(100,Math.round(p.completed/p.total*100)):(p.done?100:0);
 $('#ollama-progress-text').textContent=p.status||'Đang tải model';$('#ollama-progress-percent').textContent=p.total>0?pct+'%':'...';$('#ollama-progress-bar').style.width=p.total>0?pct+'%':(p.done?'100%':'8%');
}
function updateOcrProgress(p){
 const wrap=$('#ocr-progress');if(!wrap)return;wrap.classList.remove('hidden');
 $('#ocr-progress-text').textContent=p.status||'Đang nhận diện chữ...';$('#ocr-progress-bar').style.width=Math.round((p.progress||0)*100)+'%';
}

/* ---------- Event wiring ---------- */
function profilePage(){const p=data.profile;return pageHead('Hồ sơ người dùng','Thông tin và thành tích học tập.')+'<div class="profile-grid"><section class="panel profile-card"><div class="profile-avatar-large">'+esc(p.avatar||'🎓')+'</div><label>Tên người dùng<input class="field" id="profile-name" value="'+esc(p.name||'')+'"></label><label>Avatar<select id="profile-avatar">'+['🎓','🦊','🐱','🐉','🔥','🌟','🐼','🚀'].map(x=>'<option '+(p.avatar===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><button class="primary-btn" id="save-profile">Lưu hồ sơ</button></section><section class="panel"><h3>Thành tích</h3><div class="stats-grid"><div class="stat"><label>Level</label><strong>'+p.level+'</strong></div><div class="stat"><label>XP</label><strong>'+p.xp+'</strong></div><div class="stat"><label>Câu đã ôn</label><strong>'+data.logs.length+'</strong></div><div class="stat"><label>Bộ thẻ</label><strong>'+data.decks.length+'</strong></div></div></section></div>';}
function petPage(){const f=data.fireSpirit,p=f.pet,d=Number(f.streak||0),stage=d>=30?'Trưởng thành':d>=10?'Thiếu niên':d>=3?'Ấu niên':'Đốm lửa';return pageHead('Fire Spirit','Linh vật đồng hành học tập.')+'<section class="fire-hero"><div class="fire-pet-art">'+(d>=3?'🦊':'🔥')+'</div><div><span class="eyebrow">LEARNING COMPANION</span><h2>'+esc(p.name||'Đốm lửa')+'</h2><b>'+stage+' · '+d+' ngày</b><p>Kỷ lục: '+f.bestStreak+' ngày</p></div></section><section class="panel"><h3>Mục tiêu học tập</h3><div class="goal-presets">'+[{id:'light',label:'Nhẹ',m:15,q:10},{id:'medium',label:'Vừa',m:30,q:20},{id:'hard',label:'Chăm chỉ',m:60,q:40},{id:'deep',label:'Chuyên sâu',m:90,q:60}].map(g=>'<button class="goal-option '+(f.goalPreset===g.id?'active':'')+'" data-goal="'+g.id+'"><b>'+g.label+'</b><small>'+g.m+' phút hoặc '+g.q+' câu</small></button>').join('')+'</div></section><section class="panel"><h3>Chọn loài khi đạt 3 ngày</h3><div class="pet-species-grid">'+['Mèo lửa','Chó lửa','Rồng lửa','Phượng hoàng lửa'].map((x,i)=>'<button class="goal-option" data-species="'+x+'">'+['🐈','🐕','🐉','🦅'][i]+' '+x+'</button>').join('')+'</div><label>Tên linh vật<input class="field" id="pet-name" value="'+esc(p.name||'')+'"></label><button class="primary-btn" id="save-pet">Lưu</button><h3>Túi vật phẩm</h3><p>🔥 '+f.coins+' Flame Coin · Hỏa phù: '+f.inventory.fireCharm+'</p><button class="secondary-btn" id="pet-shop">Cửa hàng vật phẩm</button></section><section class="panel"><h3>Bộ sưu tập</h3><p>'+f.collection.length+' linh vật · '+f.memorials.length+' bia mộ</p></section>';}
function musicPage(){const m=data.music;return pageHead('Nhạc nền & Note','Thư viện nhạc cá nhân và ghi chú.')+'<div class="music-layout"><section class="panel"><h3>Thư viện nhạc</h3><button class="primary-btn" id="add-music">＋ Tải nhạc từ máy</button><div class="track-list">'+(m.tracks||[]).map((t,i)=>'<div class="setting"><b>'+esc(t.name)+'</b><button class="secondary-btn" data-play-track="'+i+'">Phát</button></div>').join('')+'</div><label>Âm lượng <input type="range" id="music-volume" min="0" max="100" value="'+m.volume+'"></label><label>Chế độ<select id="music-mode"><option value="sequential">Tuần tự</option><option value="random">Ngẫu nhiên</option><option value="repeat">Lặp lại</option><option value="repeat-one">Lặp một bài</option></select></label><p class="sub">Bong bóng nhạc nổi ở góc màn hình luôn khả dụng khi chuyển trang.</p></section><section class="panel"><h3>Note nhanh</h3><textarea class="field" id="quick-note" rows="12" placeholder="Ghi công thức hoặc kiến thức...">'+esc(data.notes[0]?.text||'')+'</textarea><button class="primary-btn" id="save-note">Lưu ghi chú</button></section></div>';}

function render(){
 updateHeader();
 const map={overview,cards:cardsPage,study:renderStudy,ai:aiPage,stats:statsPage,settings:settingsPage,profile:profilePage,pet:petPage,music:musicPage};
 $('#content').innerHTML=(map[page]||overview)();
 bindPage();
}
function bindPage(){
 const on=(id,event,fn)=>{const el=document.getElementById(id);if(el)el.addEventListener(event,fn)};
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 document.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>{activeSubject=b.dataset.subject===activeSubject?'Tất cả':b.dataset.subject;render()});
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{data.studyPrefs.mode=b.dataset.mode;save();render()});
 document.querySelectorAll('[data-edit-deck]').forEach(b=>b.onclick=e=>{e.stopPropagation();openDeckModal(b.dataset.editDeck)});
 document.querySelectorAll('[data-use-deck]').forEach(b=>b.onclick=()=>{data.studyPrefs.selectedDeckIds=[b.dataset.useDeck];data.studyPrefs.mode='mixed';save();startSession(b.dataset.useDeck)});
 document.querySelectorAll('[data-action="add-deck"]').forEach(b=>b.onclick=()=>openDeckModal(null));

 if(page==='overview'){
  on('select-all-decks','click',()=>{const all=data.decks.map(d=>d.id),current=getSelectedDeckIds();data.studyPrefs.selectedDeckIds=current.length===all.length?[]:all;save();render()});
  document.querySelectorAll('[data-session-deck]').forEach(box=>box.onchange=()=>{
   const checked=[...document.querySelectorAll('[data-session-deck]:checked')].map(x=>x.dataset.sessionDeck);
   data.studyPrefs.selectedDeckIds=checked;save();
  });
  on('pref-mode','change',e=>{data.studyPrefs.mode=e.target.value;save();render()});
  on('pref-count','change',e=>{data.studyPrefs.questionCount=Number(e.target.value);save()});
  on('pref-order','change',e=>{data.studyPrefs.order=e.target.value;save()});
  on('pref-due','change',e=>{data.studyPrefs.dueOnly=e.target.checked;save()});
  on('start-session','click',()=>startSession());
  on('merge-selected','click',()=>{$('.session-deck-list')?.scrollIntoView({behavior:'smooth',block:'center'});notify('Chọn các bộ thẻ bằng ô tích, sau đó nhấn Bắt đầu ôn tập để trộn chung.')});
 }
 if(page==='cards'){
  on('new-card','click',()=>openCardModal(null));on('import-structured','click',openStructuredImport);on('new-deck','click',()=>openDeckModal(null));
  on('card-filter','change',e=>{selectedDeck=e.target.value;render()});
  on('card-search','input',e=>{search=e.target.value;const pos=e.target.selectionStart;const list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&(c.question+' '+c.answer+' '+c.tags.join(' ')).toLowerCase().includes(search.toLowerCase()));const holder=$('.card-list-v2');holder.innerHTML=list.map(c=>'<article class="flash-row"><div class="flash-row-image">'+(c.image?'<img src="'+c.image+'">':'<span>▤</span>')+'</div><div class="flash-row-body"><h3>'+esc(c.question)+'</h3><p>'+esc(c.answer)+'</p></div><div><button class="icon-btn" data-edit-card="'+c.id+'">✎</button><button class="icon-btn" data-delete-card="'+c.id+'">×</button></div></article>').join('');holder.querySelectorAll('[data-edit-card]').forEach(b=>b.onclick=()=>openCardModal(b.dataset.editCard));holder.querySelectorAll('[data-delete-card]').forEach(b=>b.onclick=()=>deleteCard(b.dataset.deleteCard));e.target.focus();e.target.setSelectionRange(pos,pos)});
  document.querySelectorAll('[data-edit-card]').forEach(b=>b.onclick=()=>openCardModal(b.dataset.editCard));
  document.querySelectorAll('[data-delete-card]').forEach(b=>b.onclick=()=>deleteCard(b.dataset.deleteCard));
  document.querySelectorAll('[data-study-card]').forEach(b=>b.onclick=()=>{data.studyPrefs.selectedDeckIds=[data.cards.find(c=>c.id===b.dataset.studyCard)?.deckId].filter(Boolean);save();const c=data.cards.find(c=>c.id===b.dataset.studyCard);if(c)c.dueAt=now();startSession(c?.deckId)});
 }
 if(page==='study'){
  on('flip-card','click',()=>{showAnswer=true;render()});
  on('end-session','click',()=>{if(questionTimer)clearInterval(questionTimer);session.index=session.cards.length;render()});
  on('skip-question','click',()=>{if(session){session.done++;nextQuestion()}});
  on('next-question','click',nextQuestion);
  on('repeat-session','click',startAgain);
  on('shuffle-remaining','click',()=>{const rest=shuffle(session.cards.slice(session.index+1));session.cards=[...session.cards.slice(0,session.index+1),...rest];notify('Đã trộn các câu còn lại.')});
  document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>recordFlashcardReview(b.dataset.review));
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>chooseQuizAnswer(qChoiceValue(b.dataset.choice)));
  document.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>chooseQuizAnswer(b.dataset.tf));
  on('check-cloze','click',()=>chooseQuizAnswer($('#cloze-answer').value));document.querySelectorAll('[data-multi-choice]').forEach(el=>el.onchange=()=>{const q=quizState||makeQuiz(getCurrentCard(),actualMode());quizState={...q,selected:[...document.querySelectorAll('[data-multi-choice]:checked')].map(x=>Number(x.dataset.multiChoice))};});on('check-multi','click',()=>chooseQuizAnswer(quizState?.selected||[...document.querySelectorAll('[data-multi-choice]:checked')].map(x=>Number(x.dataset.multiChoice))));document.querySelectorAll('[data-matrix]').forEach(el=>el.onclick=()=>{const q=quizState||makeQuiz(getCurrentCard(),'tf-matrix'),answers={...(quizState?.answers||{})};answers[Number(el.dataset.matrix)]=el.dataset.value==='true';quizState={...q,answers};render()});on('check-matrix','click',()=>{const q=quizState||makeQuiz(getCurrentCard(),'tf-matrix'),a=quizState?.answers||{};if(Object.keys(a).length!==(q.statements||[]).length){notify('Hãy đánh giá đủ các nhận định.');return}chooseQuizAnswer(a)});on('check-short','click',()=>chooseQuizAnswer($('#short-answer-input').value));on('short-answer-input','input',e=>{e.target.value=e.target.value.replace(/[^0-9,.-]/g,'').slice(0,4)});on('short-answer-input','keydown',e=>{if(e.key==='Enter')chooseQuizAnswer(e.target.value)});
  document.querySelectorAll('[data-multi-choice]').forEach(el=>el.onchange=()=>{const q=quizState||makeQuiz(getCurrentCard(),actualMode());quizState={...q,selected:[...document.querySelectorAll('[data-multi-choice]:checked')].map(x=>Number(x.dataset.multiChoice))};});
  on('check-multi','click',()=>chooseQuizAnswer(quizState?.selected||[...document.querySelectorAll('[data-multi-choice]:checked')].map(x=>Number(x.dataset.multiChoice))));
  document.querySelectorAll('[data-matrix]').forEach(el=>el.onclick=()=>{const q=quizState||makeQuiz(getCurrentCard(),'tf-matrix');const answers={...(quizState?.answers||{})};answers[Number(el.dataset.matrix)]=el.dataset.value==='true';quizState={...q,answers};render();});
  on('check-matrix','click',()=>{const q=quizState||makeQuiz(getCurrentCard(),'tf-matrix'),a=quizState?.answers||{};if(Object.keys(a).length!==(q.statements||[]).length){notify('Hãy đánh giá đủ tất cả nhận định.');return;}chooseQuizAnswer(a);});
  on('check-short','click',()=>chooseQuizAnswer($('#short-answer-input').value));
  on('short-answer-input','input',e=>{e.target.value=e.target.value.replace(/[^0-9,.-]/g,'').slice(0,4)});
  on('short-answer-input','keydown',e=>{if(e.key==='Enter')chooseQuizAnswer(e.target.value)});
  on('cloze-answer','keydown',e=>{if(e.key==='Enter')chooseQuizAnswer(e.target.value)});
 }
 if(page==='ai'){
  on('choose-file','click',async()=>{
   try{const f=await window.remindAPI.selectDocument();if(f){$('#ai-text').value=f.text;$('#file-name').textContent=f.name+(f.ocrUsed?' · Đã OCR':'')+(f.ocrPages?' · OCR '+f.ocrPages+' trang':'')+(f.truncated?' · Đã giới hạn nội dung':'');notify(f.ocrUsed?'Đã đọc tài liệu bằng OCR.':'Đã đọc tài liệu.');}}
   catch(e){$('#ai-error').textContent=e.message;$('#ai-error').classList.remove('hidden')}
  });
  on('generator-mode','change',e=>{const local=e.target.value==='ollama';$('#ollama-box').classList.toggle('hidden',!local);$('#offline-info').classList.toggle('hidden',local);if(local)checkOllamaUI()});
  on('check-ollama','click',checkOllamaUI);on('download-ollama','click',downloadOllamaUI);on('generate-ai','click',makeAI);
  if(window.remindAPI.onOllamaProgress)window.remindAPI.onOllamaProgress(updateOllamaProgress);
  if(window.remindAPI.onOcrProgress)window.remindAPI.onOcrProgress(updateOcrProgress);
 }
 if(page==='profile'){on('save-profile','click',()=>{data.profile.name=$('#profile-name').value.trim()||'Người học ReMind';data.profile.avatar=$('#profile-avatar').value;save();notify('Đã lưu hồ sơ.')});}
 if(page==='pet'){document.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{data.fireSpirit.goalPreset=b.dataset.goal;save();render()});document.querySelectorAll('[data-species]').forEach(b=>b.onclick=()=>{data.fireSpirit.pet.species=b.dataset.species;render()});on('save-pet','click',()=>{data.fireSpirit.pet.name=$('#pet-name').value.trim()||'Đốm lửa';save();render()});on('pet-shop','click',()=>{const f=data.fireSpirit,items=[{id:'fireCharm',name:'Hỏa phù bảo vệ',cost:20},{id:'phoenixFeather',name:'Lông phượng hoàng',cost:50},{id:'reviveHeart',name:'Trái tim lửa',cost:80}];const choice=prompt('CỬA HÀNG FLAME COIN\\n'+items.map((x,i)=>(i+1)+'. '+x.name+' – '+x.cost+' coin').join('\\n')+'\\nSố dư: '+f.coins+' coin\\nNhập số vật phẩm muốn mua:');const item=items[Number(choice)-1];if(!item)return;if(f.coins<item.cost){notify('Không đủ Flame Coin.');return;}f.coins-=item.cost;f.inventory[item.id]=(f.inventory[item.id]||0)+1;save();render();notify('Đã mua '+item.name+'.')});}
 if(page==='music'){on('add-music','click',async()=>{try{const t=await window.remindAPI.selectAudio();if(t){data.music.tracks.push(t);save();render();notify('Đã thêm '+t.name)}}catch(e){notify(e.message)}});on('music-volume','input',e=>{data.music.volume=Number(e.target.value);const a=$('#remind-global-audio');if(a)a.volume=data.music.volume/100;const global=$('#music-global-volume');if(global)global.value=data.music.volume;save()});on('music-mode','change',e=>{data.music.mode=e.target.value;const global=$('#music-global-mode');if(global)global.value=e.target.value;save()});on('save-note','click',()=>{data.notes.unshift({id:uid(),text:$('#quick-note').value,updatedAt:now()});data.notes=data.notes.slice(0,100);save();notify('Đã lưu ghi chú.')});document.querySelectorAll('[data-play-track]').forEach(b=>b.onclick=async()=>{const t=data.music.tracks[Number(b.dataset.playTrack)],payload=await window.remindAPI.readAudio({id:t.id});const raw=atob(payload.base64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);if(musicObjectUrl)URL.revokeObjectURL(musicObjectUrl);musicObjectUrl=URL.createObjectURL(new Blob([bytes],{type:payload.mimeType}));const a=$('#remind-audio');a.src=musicObjectUrl;a.volume=data.music.volume/100;a.play()});}
 if(page==='settings'){
  on('toggle-theme','click',()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()});
  on('daily-goal','change',e=>{data.dailyGoal=Number(e.target.value);save()});document.querySelectorAll('[data-time-limit]').forEach(el=>el.onchange=()=>{data.studyPrefs.timeLimits[el.dataset.timeLimit]=Math.max(0,Math.min(600,Number(el.value)||0));save()});
  on('export','click',exportData);on('import-btn','click',()=>$('#import-file').click());on('import-file','change',e=>importData(e.target.files[0]));
 }
}
function updateMusicDock(){const track=data.music.tracks[currentTrackIndex],label=$('#music-current-track'),audio=$('#remind-global-audio'),play=$('#music-play');if(label)label.textContent=track?track.name:'Chưa phát bài nhạc nào';if(play&&audio)play.textContent=audio.paused?'▶':'Ⅱ';}
async function playMusicTrack(index){const tracks=data.music.tracks||[];if(!tracks.length){notify('Hãy tải nhạc lên trước.');return;}currentTrackIndex=(index+tracks.length)%tracks.length;const track=tracks[currentTrackIndex],payload=await window.remindAPI.readAudio({id:track.id}),raw=atob(payload.base64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);if(musicObjectUrl)URL.revokeObjectURL(musicObjectUrl);musicObjectUrl=URL.createObjectURL(new Blob([bytes],{type:payload.mimeType}));const audio=$('#remind-global-audio');audio.src=musicObjectUrl;audio.volume=Number(data.music.volume||65)/100;audio.loop=data.music.mode==='repeat-one';await audio.play();updateMusicDock();}
function nextMusicTrack(){const count=data.music.tracks.length;if(!count)return;if(data.music.mode==='random'){let n=currentTrackIndex;if(count>1)while(n===currentTrackIndex)n=Math.floor(Math.random()*count);playMusicTrack(n);}else if(currentTrackIndex<count-1)playMusicTrack(currentTrackIndex+1);else if(data.music.mode==='repeat')playMusicTrack(0);else{$('#remind-global-audio').pause();updateMusicDock();}}
function bindMusicDock(){const bubble=$('#music-bubble'),dock=$('#music-dock'),audio=$('#remind-global-audio');if(!bubble||!dock||!audio)return;bubble.onclick=()=>{if(!musicBubbleDragged)dock.classList.toggle('hidden');musicBubbleDragged=false;};$('#music-dock-close').onclick=()=>dock.classList.add('hidden');$('#music-play').onclick=()=>{if(audio.paused){if(currentTrackIndex<0)playMusicTrack(0);else audio.play();}else audio.pause();updateMusicDock();};$('#music-next').onclick=nextMusicTrack;$('#music-prev').onclick=()=>playMusicTrack(Math.max(0,currentTrackIndex-1));$('#music-global-volume').value=data.music.volume;$('#music-global-volume').oninput=e=>{data.music.volume=Number(e.target.value);audio.volume=data.music.volume/100;const v=$('#music-volume');if(v)v.value=data.music.volume;save();};$('#music-global-mode').value=data.music.mode;$('#music-global-mode').onchange=e=>{data.music.mode=e.target.value;audio.loop=e.target.value==='repeat-one';const v=$('#music-mode');if(v)v.value=data.music.mode;save();};$('#music-save-note').onclick=()=>{data.notes.unshift({id:uid(),text:$('#music-global-note').value,updatedAt:now()});data.notes=data.notes.slice(0,100);save();notify('Đã lưu Note.');};audio.onended=()=>{if(data.music.mode==='repeat-one'){audio.currentTime=0;audio.play();}else nextMusicTrack();};audio.onplay=updateMusicDock;audio.onpause=updateMusicDock;let drag=false,dx=0,dy=0;bubble.addEventListener('pointerdown',e=>{drag=true;musicBubbleDragged=false;const box=bubble.getBoundingClientRect();dx=e.clientX-box.left;dy=e.clientY-box.top;bubble.setPointerCapture(e.pointerId);});bubble.addEventListener('pointermove',e=>{if(!drag)return;musicBubbleDragged=true;bubble.style.left=Math.max(0,Math.min(innerWidth-bubble.offsetWidth,e.clientX-dx))+'px';bubble.style.top=Math.max(0,Math.min(innerHeight-bubble.offsetHeight,e.clientY-dy))+'px';bubble.style.right='auto';bubble.style.bottom='auto';});bubble.addEventListener('pointerup',()=>{drag=false;});bubble.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dock.classList.toggle('hidden');}});updateMusicDock();}

function qChoiceValue(index){
 const c=getCurrentCard(),q=quizState||makeQuiz(c,'mcq');return q.choices[Number(index)];
}
function startOcrNoop(){}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
$('#theme-toggle').onclick=()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()};
$('#quick-ai').onclick=()=>go('ai');
bindMusicDock();
$('#mobile-menu').onclick=()=>$('#sidebar').classList.toggle('open');
render();
})();