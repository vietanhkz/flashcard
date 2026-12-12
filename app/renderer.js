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
 studyPrefs:{selectedDeckIds:[],selectionConfigured:false,mode:'mixed',questionCount:20,order:'random',dueOnly:false,weakOnly:false}
};
let data;
try{data=JSON.parse(localStorage.getItem(KEY))||JSON.parse(JSON.stringify(seed))}catch{data=JSON.parse(JSON.stringify(seed))}
data.decks=Array.isArray(data.decks)?data.decks:[];
data.cards=Array.isArray(data.cards)?data.cards:[];
data.logs=Array.isArray(data.logs)?data.logs:[];
data.occlusionAssets=data.occlusionAssets&&typeof data.occlusionAssets==='object'?data.occlusionAssets:{};
data.studyPrefs=Object.assign({},seed.studyPrefs,data.studyPrefs||{});
if(typeof data.studyPrefs.selectionConfigured!=='boolean')data.studyPrefs.selectionConfigured=false;
data.decks.forEach((d,i)=>{
 if(!d.subject)d.subject=inferSubject(d.name);
 const s=subjectInfo(d.subject);
 if(!d.icon)d.icon=s.icon;
 if(!d.color)d.color=s.ink;
 if(!d.description)d.description='';
 if(typeof d.iconImage!=='string')d.iconImage=null;
 d.settings=Object.assign({dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false},d.settings||{});
});
data.cards.forEach(c=>{if(!Array.isArray(c.tags))c.tags=[];if(typeof c.image!=='string')c.image=null;if(typeof c.answerImage!=='string')c.answerImage=null});
let page='overview',activeSubject='Tất cả',studyIndex=0,showAnswer=false,selectedDeck='all',search='',draft=[],toastTimer=null,pendingImage=null,pendingAnswerImage=null,pendingDeckIconImage=null,session=null,activeQuiz=null,quizState=null,sessionTimerHandle=null;
let selectedCardIds=new Set();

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
function safeDeckImage(value){
 const image=String(value||'');
 return /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(image)&&image.length<1500000?image:'';
}
function deckIconMarkup(deck){
 const image=safeDeckImage(deck?.iconImage);
 return image?'<img class="deck-logo-img" src="'+image+'" alt="">':esc(deck?.icon||subjectInfo(deck?.subject).icon);
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){notify('Bộ nhớ gần đầy. Hãy giảm dung lượng ảnh trong flashcard hoặc xuất bản sao lưu.');}}
function notify(msg){const t=$('#toast');if(!t)return;t.textContent=msg;t.classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.add('hidden'),3000)}
function due(){return data.cards.filter(c=>Number(c.dueAt||0)<=now()).sort((a,b)=>(a.dueAt||0)-(b.dueAt||0))}
function today(){return data.logs.filter(l=>l.reviewedAt>=dayStart())}
function deckName(id){return data.decks.find(d=>d.id===id)?.name||'Bộ thẻ'}
function streak(){let n=0,d=new Date(),days=new Set(data.logs.map(x=>new Date(x.reviewedAt).toDateString()));while(days.has(d.toDateString())){n++;d.setDate(d.getDate()-1)}return n}
function accuracy(){return today().length?Math.round(today().filter(x=>x.rating!=='again'&&x.correct!==false).length/today().length*100):0}
function getSelectedDeckIds(){const ids=(data.studyPrefs.selectedDeckIds||[]).filter(id=>data.decks.some(d=>d.id===id));return ids.length?ids:(data.studyPrefs.selectionConfigured?[]:data.decks.map(d=>d.id))}
function deckCards(ids){return data.cards.filter(c=>ids.includes(c.deckId))}
function updateHeader(){
 document.body.classList.toggle('page-overview',page==='overview');
 const names={overview:'Trang chủ',cards:'Bộ thẻ của tôi',study:'Ôn tập',ai:'Tạo flashcard tự động',stats:'Thống kê',settings:'Cài đặt'};
 $('#page-title').textContent=names[page]||'ReMind';
 $('#date-label').textContent=new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
 $('#due-count').textContent=due().length;
 $('#streak-count').textContent=streak()+' ngày liên tiếp';
 $('#theme-toggle').textContent=data.theme==='dark'?'☀':'☾';
 document.documentElement.classList.toggle('dark',data.theme==='dark');
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
}
function go(p){page=p;showAnswer=false;$('#sidebar').classList.remove('open');if(p==='study')startSessionCountdown();else clearSessionCountdown();render()}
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
  return '<button class="subject-tile '+(active?'selected':'')+'" data-subject="'+esc(s.name)+'" style="--tile-bg:'+s.color+';--tile-ink:'+s.ink+'"><span class="subject-symbol">'+s.icon+'</span><b>'+esc(s.name)+'</b><small>'+count+' bộ thẻ</small></button>';
 }).join('')+'<button class="subject-tile add-subject" data-action="add-deck"><span class="subject-symbol">＋</span><b>Thêm bộ thẻ</b><small>Tạo môn học mới</small></button></div>';
}
function deckCard(d){
 const cards=data.cards.filter(c=>c.deckId===d.id),learned=cards.filter(c=>c.reps>=2).length,pct=cards.length?Math.round(learned/cards.length*100):0;
 return '<article class="deck-card-v2" style="--deck-color:'+esc(d.color)+'"><div class="deck-card-head"><div class="deck-art">'+deckIconMarkup(d)+'</div><button class="kebab" data-edit-deck="'+d.id+'" title="Tùy chỉnh">⋮</button></div><div class="deck-title-line"><h3>'+esc(d.name)+'</h3><span class="subject-mini">'+esc(d.subject||'Khác')+'</span></div><p class="deck-count">'+cards.length+' thẻ · '+cards.filter(c=>c.dueAt<=now()).length+' đến hạn</p><div class="deck-progress"><div class="progress-track"><i style="width:'+pct+'%"></i></div><small>Đã học '+pct+'%</small></div><div class="deck-card-actions"><button class="text-btn" data-use-deck="'+d.id+'">Ôn bộ này →</button><button class="icon-btn" data-edit-deck="'+d.id+'" title="Chỉnh sửa bộ thẻ">✎</button></div></article>';
}
function modeTiles(){
 return '<div class="mode-tiles">'+MODES.map(m=>'<button class="mode-tile '+m.color+(data.studyPrefs.mode===m.id?' active':'')+'" data-mode="'+m.id+'"><span>'+m.icon+'</span><b>'+m.name+'</b><small>'+m.sub+'</small></button>').join('')+'</div>';
}
function deckSelection(){
 const ids=getSelectedDeckIds();
 const totalCards=data.cards.filter(card=>ids.includes(card.deckId)).length;
 return '<div class="session-deck-list"><div class="session-list-top"><div><b>Chọn bộ thẻ để ôn tập</b><small id="selected-deck-summary">'+ids.length+' bộ đã chọn · '+totalCards+' thẻ · '+(ids.length>1?'Sẽ trộn chung trong một phiên':'Có thể chọn thêm bộ khác')+'</small></div><div class="session-select-actions"><button class="text-btn" id="select-all-decks">Chọn tất cả</button><button class="text-btn" id="clear-selected-decks">Bỏ chọn</button></div></div>'+
 data.decks.map(d=>'<label class="session-deck-row"><input type="checkbox" data-session-deck="'+d.id+'" '+(ids.includes(d.id)?'checked':'')+'><span class="mini-icon" style="background:'+subjectInfo(d.subject).color+'">'+deckIconMarkup(d)+'</span><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ</small><button type="button" class="icon-btn" data-edit-deck="'+d.id+'" title="Thiết lập bộ thẻ">⚙</button></label>').join('')+
 '<button class="add-deck-inline" data-action="add-deck">＋ Thêm bộ thẻ</button></div>';
}
function studySettings(){
 const p=data.studyPrefs;
 return '<div class="panel session-settings"><h3>⚙ Tùy chỉnh ôn tập</h3><div class="form-row"><label>Dạng câu hỏi<select id="pref-mode">'+MODES.map(m=>'<option value="'+m.id+'" '+(p.mode===m.id?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></label><label>Số câu mặc định<select id="pref-count">'+[5,10,15,20,30,40,50,100].map(n=>'<option value="'+n+'" '+(Number(p.questionCount)===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><div class="form-row"><label>Thứ tự<select id="pref-order"><option value="random" '+(p.order==='random'?'selected':'')+'>Trộn ngẫu nhiên các bộ đã chọn</option><option value="deck" '+(p.order==='deck'?'selected':'')+'>Theo từng bộ thẻ</option><option value="due" '+(p.order==='due'?'selected':'')+'>Ưu tiên thẻ đến hạn</option></select></label><label class="check-setting"><input type="checkbox" id="pref-due" '+(p.dueOnly?'checked':'')+'> Chỉ ôn thẻ đến hạn</label></div><div class="form-row goal-row"><label>Mục tiêu số thẻ<select id="pref-goal-count"><option value="0" '+(!Number(p.goalCount)?'selected':'')+'>Theo số thẻ mặc định</option>'+[20,30,50,100].map(n=>'<option value="'+n+'" '+(Number(p.goalCount)===n?'selected':'')+'>'+n+' thẻ</option>').join('')+'</select></label><label>Thời gian mục tiêu<select id="pref-goal-minutes"><option value="0" '+(!Number(p.goalMinutes)?'selected':'')+'>Không giới hạn</option>'+[15,20,30,45,60].map(n=>'<option value="'+n+'" '+(Number(p.goalMinutes)===n?'selected':'')+'>'+n+' phút</option>').join('')+'</select></label></div><div class="form-row"><label>Pomodoro<select id="pref-pomodoro"><option value="off" '+((p.pomodoroMode||'off')==='off'?'selected':'')+'>Tắt Pomodoro</option><option value="25-5" '+(p.pomodoroMode==='25-5'?'selected':'')+'>25 phút học / 5 phút nghỉ</option><option value="50-10" '+(p.pomodoroMode==='50-10'?'selected':'')+'>50 phút học / 10 phút nghỉ</option></select></label><small class="notice">Sau 4 vòng học sẽ có một lần nghỉ dài 15 phút.</small></div><label class="check-setting goal-weak"><input type="checkbox" id="pref-weak-only" '+(p.weakOnly?'checked':'')+'> Ưu tiên / chỉ ôn thẻ yếu trước kỳ kiểm tra</label><button class="primary-btn start-session" id="start-session">▶ Bắt đầu ôn tập</button><small class="goal-hint">Ví dụ: chọn 50 thẻ và 30 phút để tạo phiên có mục tiêu; FSRS tự cập nhật lịch ôn sau mỗi lần đánh giá.</small></div>';
}
function autoCreatePanel(){
 return '<div class="panel ai-quick-panel"><div class="ai-panel-heading"><span>✦</span><div><b>Tạo flashcard tự động</b><small>Từ Excel 2 cột, tài liệu, văn bản hoặc ảnh (offline)</small></div></div><div class="mini-drop" id="quick-file-drop"><b>⇧</b><strong>Kéo thả hoặc chọn file</strong><small>PDF, DOCX, TXT, MD, ảnh PNG/JPG (OCR)</small><button class="secondary-btn" data-go="ai">Chọn tài liệu</button></div><div class="ai-checks"><span>✓ Đọc thông minh</span><span>✓ Trích ý chính</span><span>✓ Tạo nhiều dạng câu hỏi</span></div><button class="primary-btn" data-go="ai" style="width:100%">✦ Mở công cụ tạo thẻ</button></div>';
}
function selectedDeckPanel(){
 const ids=getSelectedDeckIds(),d=data.decks.find(x=>x.id===ids[0]);
 if(!d)return '<div class="panel"><h3>Tùy chỉnh bộ thẻ</h3><p class="sub">Chọn một bộ thẻ để thiết lập.</p></div>';
 return '<div class="panel deck-custom-panel"><div class="panel-title"><span>☷</span><h3>Tùy chỉnh bộ thẻ</h3></div><div class="selected-deck-mini"><span class="deck-art small">'+deckIconMarkup(d)+'</span><div><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ · '+esc(d.subject)+'</small></div><button class="icon-btn" data-edit-deck="'+d.id+'">✎</button></div><button class="setting-link" data-edit-deck="'+d.id+'">✎ Chỉnh sửa thông tin, màu, biểu tượng, ảnh bìa</button><button class="setting-link" data-go="cards">▤ Quản lý thẻ (thêm, sửa, xóa, chèn ảnh)</button><button class="setting-link" data-edit-deck="'+d.id+'">⚙ Thiết lập ôn tập riêng</button><button class="setting-link" data-go="cards">◇ Gắn thẻ tag và phân nhóm</button><button class="setting-link" id="merge-selected">⤨ Trộn với bộ thẻ khác</button></div>';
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
function cardThumbnailSource(card){return card.image||card.occlusion?.imageData||data.occlusionAssets?.[card.occlusion?.assetId]||''}
function cardListMarkup(list){
 if(!list.length)return '<div class="empty">Không có flashcard phù hợp.</div>';
 return list.map(c=>'<article class="flash-row '+(selectedCardIds.has(c.id)?'selected':'')+'"><label class="card-select-wrap" title="Chọn thẻ"><input type="checkbox" data-card-select="'+c.id+'" '+(selectedCardIds.has(c.id)?'checked':'')+'><span></span></label><div class="flash-row-image">'+(cardThumbnailSource(c)?'<img src="'+cardThumbnailSource(c)+'" alt="">':'<span>'+esc((data.decks.find(d=>d.id===c.deckId)||{}).icon||'▤')+'</span>')+'</div><div class="flash-row-body"><div class="meta">'+esc(deckName(c.deckId))+' · '+c.reps+' lượt ôn</div><h3>'+esc(c.question)+'</h3><p>'+esc(c.answer)+'</p><div class="tag-row">'+(c.tags||[]).map(t=>'<span>#'+esc(t)+'</span>').join('')+'</div></div><div class="flash-row-actions"><button class="icon-btn" data-study-card="'+c.id+'" title="Ôn thẻ">▶</button><button class="icon-btn" data-edit-card="'+c.id+'" title="Sửa thẻ">✎</button><button class="icon-btn" data-delete-card="'+c.id+'" title="Xóa thẻ">×</button></div></article>').join('');
}
function updateCardBulkUI(){
 const count=$('#selected-card-count'),remove=$('#delete-selected-cards'),selectAll=$('#select-visible-cards');
 if(count)count.textContent=selectedCardIds.size+' thẻ đã chọn';
 if(remove){remove.disabled=selectedCardIds.size===0;remove.textContent=selectedCardIds.size?'Xóa '+selectedCardIds.size+' thẻ':'Xóa thẻ đã chọn'}
 if(selectAll){
  const visible=[...document.querySelectorAll('[data-card-select]')];
  selectAll.checked=visible.length>0&&visible.every(input=>input.checked);
  selectAll.indeterminate=visible.some(input=>input.checked)&&!selectAll.checked;
 }
 document.querySelectorAll('[data-card-select]').forEach(input=>input.closest('.flash-row')?.classList.toggle('selected',input.checked));
}
function deleteSelectedCards(){
 const ids=new Set(selectedCardIds);
 if(!ids.size){notify('Hãy chọn ít nhất một thẻ để xóa.');return}
 if(!confirm('Bạn có chắc muốn xóa '+ids.size+' flashcard đã chọn? Thao tác này không thể hoàn tác.'))return;
 data.cards=data.cards.filter(card=>!ids.has(card.id));
 selectedCardIds.clear();save();render();notify('Đã xóa '+ids.size+' flashcard.');
}
function cardsPage(){
 const list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&((c.question+' '+c.answer+' '+(c.tags||[]).join(' ')).toLowerCase().includes(search.toLowerCase())));
 return pageHead('Thư viện flashcards','Quản lý bộ thẻ, hình ảnh và kiến thức của bạn.','<button class="secondary-btn" id="community-browser">Kho bộ thẻ</button><button class="secondary-btn" id="anki-import">Nhập Anki</button><button class="secondary-btn" id="anki-export">Xuất Anki</button><button class="secondary-btn" id="new-occlusion">▧ Image Occlusion</button><button class="primary-btn" id="new-card">＋ Thêm flashcard</button>')+
 '<input type="file" id="anki-file" class="hidden" accept=".txt,.tsv,text/plain">'+
 '<div class="toolbar"><input type="file" id="community-file" class="hidden" accept=".remind.json,.json"><input class="field search" id="card-search" placeholder="Tìm kiếm câu hỏi, đáp án, tag..." value="'+esc(search)+'"><select id="card-filter"><option value="all">Tất cả bộ thẻ</option>'+data.decks.map(d=>'<option value="'+d.id+'" '+(selectedDeck===d.id?'selected':'')+'>'+esc(d.name)+'</option>').join('')+'</select></div>'+
 '<div class="card-bulk-toolbar"><label><input type="checkbox" id="select-visible-cards"> Chọn tất cả thẻ đang hiển thị</label><span id="selected-card-count">0 thẻ đã chọn</span><button class="danger-btn" id="delete-selected-cards" disabled>Xóa thẻ đã chọn</button></div>'+
 '<div class="card-list-v2">'+cardListMarkup(list)+'</div>'+
 '<div class="panel form-panel"><h3>Quản lý các bộ thẻ</h3><div class="deck-manage-list">'+data.decks.map(d=>'<div><span class="mini-icon" style="background:'+subjectInfo(d.subject).color+'">'+deckIconMarkup(d)+'</span><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ</small><button class="icon-btn" data-edit-deck="'+d.id+'">⚙</button></div>').join('')+'</div><button class="secondary-btn" id="new-deck">＋ Tạo bộ thẻ mới</button></div>';
}
function quickEntryPanel(){
 return '<section class="panel form-panel quick-entry-panel"><div class="panel-title"><span>⌁</span><h3>Nhập nhanh theo từng dòng</h3></div>'+
 '<p class="sub">Chọn đúng kiểu dữ liệu trước khi dán nội dung. Mỗi dòng là một câu hỏi / một thẻ.</p>'+
 '<div class="quick-entry-grid"><label>Kiểu nhập<select class="field" id="quick-line-mode">'+
 '<option value="legacy">Flashcard: -Câu hỏi -Đáp án -Chương</option>'+
 '<option value="tf_single">Đúng / Sai: -Một nhận định</option>'+
 '<option value="tf_multi_correct">Chọn các ý đúng: -Ý 1 -Ý 2 -Ý 3 -Ý 4</option>'+
 '<option value="tf_multi_incorrect">Chọn các ý sai: -Ý 1 -Ý 2 -Ý 3 -Ý 4</option>'+
 '<option value="cloze">Điền khuyết: câu có -phần cần ẩn- trong câu</option>'+
 '<option value="mcq">Trắc nghiệm: -Câu hỏi -Đáp án đúng -Đáp án sai 2 -Đáp án sai 3 -Đáp án sai 4</option>'+
 '</select></label><label>Lưu vào bộ thẻ<select class="field" id="quick-line-deck">'+data.decks.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.icon)+' '+esc(d.name)+'</option>').join('')+'</select></label></div>'+
 '<div class="quick-mode-guide" id="quick-mode-guide">Mỗi dòng theo mẫu: -Câu hỏi -Câu trả lời -Tên chương</div>'+
 '<label>Danh sách câu lệnh<textarea class="field quick-line-input" id="quick-line-text" rows="7" placeholder="-Câu hỏi 1 -Câu trả lời 1 -Chương 1&#10;-Câu hỏi 2 -Câu trả lời 2 -Chương 2"></textarea></label>'+
 '<div class="quick-entry-actions"><button class="primary-btn" id="parse-quick-lines">▤ Phân tích các dòng</button><button class="secondary-btn" id="manual-add-card">＋ Nhập tay một thẻ</button></div>'+
 '<p class="notice">Đáp án chỉ dùng để chấm sau khi người học gửi câu trả lời. Trong lúc làm bài, ReMind không hiển thị đáp án đúng trước.</p><div id="quick-line-status" class="quick-line-status" aria-live="polite"></div></section>';
}
function aiPage(){
 return pageHead('Tạo flashcards tự động','Tạo thẻ từ file, văn bản hoặc ảnh. Không cần ChatGPT API.','<span class="pill">Offline · Free</span>')+
 quickEntryPanel()+
 '<div class="ai-layout"><div class="panel ai-panel-v2"><div class="ai-banner"><span>✦</span><div><b>ReMind Auto Flashcards</b><small>Đọc tài liệu, trích ý chính và gợi ý câu hỏi – đáp án.</small></div></div>'+
 '<div class="form-grid"><label>Môn học<select id="ai-subject">'+SUBJECTS.map(s=>'<option>'+esc(s.name)+'</option>').join('')+'</select></label><label>Lưu vào bộ thẻ<select id="ai-target-deck">'+data.decks.map(d=>'<option value="'+d.id+'">'+esc(d.name)+'</option>').join('')+'</select></label></div>'+
 '<div class="form-grid"><label>Số lượng thẻ<select id="ai-count">'+[5,10,15,20,30,40,50].map(n=>'<option '+(n===10?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Phương pháp tạo<select id="generator-mode"><option value="offline">Tự động offline – miễn phí</option><option value="ollama">AI mã nguồn mở – Ollama local</option></select></label></div>'+
 '<div class="form-grid"><label>Chia theo chương<select id="ai-chapter-mode"><option value="auto">Tự nhận diện đề mục</option><option value="all">Toàn tài liệu</option><option value="manual">Chương tự nhập</option></select></label><label>Tên chương<input class="field" id="ai-chapter-name" placeholder="Ví dụ: Chương 3 – Dòng điện xoay chiều"></label></div>'+
 '<div class="form-grid"><label>Độ khó<select id="ai-difficulty"><option value="auto">Tự nhận diện</option><option value="easy">Dễ</option><option value="medium">Trung bình</option><option value="hard">Khó</option></select></label><label>Loại câu hỏi<select id="ai-card-type"><option value="auto">Tự nhận diện theo nội dung</option><option value="flashcard">Flashcard</option><option value="mcq">Trắc nghiệm</option><option value="cloze">Điền khuyết</option><option value="tf">Đúng / Sai</option></select></label></div>'+
 '<div class="mode-info" id="offline-info"><b>✦ Bộ máy offline thông minh</b><p>Tự nhận diện định nghĩa, tính chất, công thức, phản ứng, bảng và gạch đầu dòng. Nếu PDF là bản scan hoặc ảnh, ReMind dùng OCR tiếng Việt + tiếng Anh ngay trên máy. Câu hỏi có trích đoạn nguồn để kiểm tra trước khi lưu.</p></div>'+
 '<div class="ollama-box hidden" id="ollama-box"><div class="ollama-head"><div><b>AI cục bộ với Ollama</b><p>Model chạy trên máy; không gửi tài liệu tới dịch vụ đám mây.</p></div><span class="status-pill" id="ollama-status">Chưa kiểm tra</span></div><label>Model<input class="field" id="ollama-model" value="qwen2.5:1.5b"></label><div class="ollama-buttons"><button class="secondary-btn" id="check-ollama">↻ Kiểm tra</button><button class="secondary-btn" id="download-ollama">↓ Tải model</button></div><div class="progress-wrap hidden" id="ollama-progress-wrap"><div class="progress-label"><span id="ollama-progress-text">Đang tải...</span><span id="ollama-progress-percent">0%</span></div><div class="track"><div class="fill" id="ollama-progress-bar" style="width:0%"></div></div></div><p class="notice">Cần cài Ollama một lần từ <a href="https://ollama.com/download/windows" target="_blank" rel="noreferrer">ollama.com/download/windows</a>.</p></div>'+
 '<label>Nội dung tài liệu<textarea id="ai-text" class="ai-text" placeholder="Dán nội dung bài học hoặc đề cương vào đây..."></textarea></label><div class="file-picker-line"><button class="secondary-btn" id="choose-file">📎 Chọn PDF / DOCX / XLSX / TXT / MD / CSV / ẢNH</button><span id="file-name" class="notice">Chưa chọn tài liệu</span></div>'+
 '<div class="ocr-progress hidden" id="ocr-progress"><span id="ocr-progress-text">Đang nhận diện chữ...</span><div class="track"><div class="fill" id="ocr-progress-bar" style="width:0%"></div></div></div>'+
 '<div class="error hidden" id="ai-error"></div><button class="primary-btn full-width" id="generate-ai">✦ Tạo flashcards</button><p class="notice">Ảnh/PDF scan: OCR chạy cục bộ, cần tải dữ liệu OCR lần đầu. Sau khi tải xong có thể dùng offline. Chữ viết tay hoặc ảnh mờ có thể nhận sai.</p></div>'+
 '<aside><div class="panel guide"><h3>Quy trình tạo thẻ</h3><div class="guide-row"><b>01 · Chọn tài liệu</b><small>PDF, Word, Excel XLSX (cột A: câu hỏi, cột B: đáp án), TXT, ảnh JPG/PNG.</small></div><div class="guide-row"><b>02 · Đọc & trích ý</b><small>OCR nếu file là ảnh hoặc PDF scan.</small></div><div class="guide-row"><b>03 · Duyệt thẻ</b><small>Kiểm tra nguồn, sửa đáp án rồi mới lưu.</small></div><div class="guide-row"><b>04 · Ôn tập</b><small>Thẻ mới sẽ nằm trong bộ thẻ đã chọn.</small></div></div><div class="panel guide"><h3>Hai chế độ</h3><p class="sub">Offline quy tắc: hoàn toàn miễn phí, không phải LLM. Ollama: dùng model mã nguồn mở local, cần tải model và có RAM phù hợp.</p></div></aside></div><div id="ai-results"></div>';
}
function chapterLabelForCard(card){
 const explicit=String(card.chapter||'').trim();if(explicit)return explicit;
 const tags=Array.isArray(card.tags)?card.tags:[];
 const chapter=tags.find(tag=>/^(chương|chuong|bài|bai|phần|phan|chapter)\b/i.test(String(tag).trim()));
 return chapter||tags[0]||deckName(card.deckId);
}
function weaknessGroups(){
 const chapterMap=new Map(),typeMap=new Map();
 for(const log of data.logs){
  const card=data.cards.find(item=>item.id===log.cardId);
  if(!card)continue;
  const chapter=chapterLabelForCard(card);
  const type=log.questionType||'Chưa phân loại';
  const elapsed=Math.max(0,Number(log.durationMs)||0);
  const wrong=log.correct===false||log.rating==='again';
  for(const [map,key] of [[chapterMap,chapter],[typeMap,type]]){
   const item=map.get(key)||{name:key,attempts:0,wrong:0,totalMs:0,timed:0};
   item.attempts++;if(wrong)item.wrong++;
   if(elapsed>0){item.totalMs+=elapsed;item.timed++}
   map.set(key,item);
  }
 }
 const finish=map=>Array.from(map.values()).map(item=>({
  ...item,
  accuracy:item.attempts?Math.round((item.attempts-item.wrong)/item.attempts*100):0,
  averageSeconds:item.timed?Math.round(item.totalMs/item.timed/1000):0
 }));
 return {
  chapters:finish(chapterMap).sort((a,b)=>a.accuracy-b.accuracy||b.attempts-a.attempts),
  types:finish(typeMap).sort((a,b)=>a.accuracy-b.accuracy)
 };
}
function gamificationSummary(){
 const xp=data.logs.reduce((sum,log)=>sum+Math.max(0,Number(log.points??(log.correct===true?3:0))||0),0);
 const level=Math.floor(xp/100)+1,progress=xp%100,accuracyRate=data.logs.length?Math.round(data.logs.filter(log=>log.correct===true).length/data.logs.length*100):0;
 const badges=[
  {icon:'🌱',name:'Bắt đầu học',hint:'Hoàn thành lượt ôn đầu tiên',unlocked:data.logs.length>=1},
  {icon:'🔥',name:'Bền bỉ',hint:'Chuỗi học 3 ngày',unlocked:streak()>=3},
  {icon:'🏅',name:'50 lượt ôn',hint:'Hoàn thành 50 lượt đánh giá',unlocked:data.logs.length>=50},
  {icon:'🎯',name:'Chính xác',hint:'Đạt từ 80% sau ít nhất 20 câu',unlocked:data.logs.length>=20&&accuracyRate>=80},
  {icon:'📚',name:'Thư viện',hint:'Sở hữu 100 flashcard',unlocked:data.cards.length>=100},
  {icon:'🖼️',name:'Thị giác',hint:'Tạo thẻ Image Occlusion đầu tiên',unlocked:data.cards.some(card=>card.occlusion)}
 ];
 return {xp,level,progress,accuracyRate,badges,unlocked:badges.filter(b=>b.unlocked).length};
}
function weaknessPanel(){
 const groups=weaknessGroups();
 const chapterRows=groups.chapters.slice(0,7).map(item=>'<tr><td><b>'+esc(item.name)+'</b></td><td>'+item.attempts+'</td><td><strong>'+item.accuracy+'%</strong></td><td>'+item.wrong+'</td><td>'+item.averageSeconds+'s</td></tr>').join('');
 const typeRows=groups.types.map(item=>'<tr><td><b>'+esc(({flashcard:'Flashcard',mcq:'Trắc nghiệm',cloze:'Điền khuyết',tf:'Đúng / Sai',tf_multi:'Đúng / Sai nhiều ý'})[item.name]||item.name)+'</b></td><td>'+item.attempts+'</td><td>'+item.accuracy+'%</td><td>'+item.averageSeconds+'s</td></tr>').join('');
 return '<div class="panel form-panel"><div class="panel-title"><span>⌁</span><h3>Phân tích điểm yếu</h3></div><p class="sub">Xếp theo độ chính xác thấp nhất. Thời gian trung bình được tính từ các lượt ôn mới có ghi nhận thời gian trả lời.</p><div class="analytics-grid"><div><h4>Chương / nhóm tag cần ôn lại</h4>'+ (chapterRows?'<table class="analytics-table"><thead><tr><th>Nhóm kiến thức</th><th>Lượt</th><th>Đúng</th><th>Sai</th><th>TB</th></tr></thead><tbody>'+chapterRows+'</tbody></table>':'<div class="analytics-empty">Chưa đủ dữ liệu. Hãy gắn tag theo chương cho flashcard.</div>')+'</div><div><h4>Dạng câu hỏi hay sai</h4>'+(typeRows?'<table class="analytics-table"><thead><tr><th>Dạng</th><th>Lượt</th><th>Đúng</th><th>TB</th></tr></thead><tbody>'+typeRows+'</tbody></table>':'<div class="analytics-empty">Dữ liệu dạng câu hỏi sẽ tích lũy sau các phiên ôn mới.</div>')+'</div></div><p class="notice">Lưu ý: dữ liệu cũ chưa có thời gian trả lời hoặc loại câu hỏi có thể được hiển thị là chưa phân loại. Tag theo chương giúp phân tích chính xác hơn.</p></div>';
}
function gamificationPanel(){
 const game=gamificationSummary();
 return '<div class="panel form-panel"><div class="panel-title"><span>✦</span><h3>Level, XP và huy hiệu</h3></div><div class="gamification-head"><div class="gamification-level">'+game.level+'</div><div class="gamification-copy"><b>Level '+game.level+' · '+game.xp+' XP</b><small>'+game.progress+'/100 XP để lên Level '+(game.level+1)+' · '+game.unlocked+'/'+game.badges.length+' huy hiệu đã mở</small></div></div><div class="xp-track"><i style="width:'+game.progress+'%"></i></div><div class="badge-grid">'+game.badges.map(badge=>'<div class="badge-item '+(badge.unlocked?'unlocked':'')+'"><span>'+badge.icon+'</span><b>'+esc(badge.name)+'</b><small>'+esc(badge.hint)+'</small></div>').join('')+'</div><p class="notice">XP được cộng từ mức tự đánh giá. Bảng xếp hạng lớp/trường chưa bật vì ứng dụng hiện chưa có hệ thống tài khoản và máy chủ đồng bộ công khai.</p></div>';
}
function statsPage(){
 const learned=data.cards.filter(c=>c.reps>=2).length,pct=Math.round(learned/Math.max(1,data.cards.length)*100);
 return pageHead('Thống kê học tập','Theo dõi tiến bộ, chương yếu, thời gian trả lời và lịch ôn FSRS.')+statCards()+
 '<div class="panel"><h3>Hoạt động 7 ngày</h3><p class="sub">Số lượt ôn tập theo ngày</p>'+chart()+'</div>'+
 '<div class="analytics-grid"><div class="panel"><h3>Thời gian và tiến độ</h3><p class="sub">Đã học vững '+learned+'/'+data.cards.length+' thẻ ('+pct+'%).</p><div class="track"><div class="fill" style="width:'+pct+'%"></div></div><p class="notice">Các thẻ có trạng thái FSRS lưu riêng độ khó và độ ổn định; lịch tiếp theo không còn chỉ dựa vào phần trăm tổng.</p></div><div class="panel"><h3>Trạng thái ôn tập</h3><p class="sub">'+data.cards.filter(c=>Number(c.dueAt||0)<=now()).length+' thẻ đến hạn · '+data.cards.filter(c=>c.srsEngine==='FSRS-7').length+' thẻ đã có lịch FSRS.</p><p class="notice">Thẻ cũ được chuyển sang FSRS dần khi được đánh giá lại, không tự bịa lịch sử ôn trước đó.</p></div></div>'+
 weaknessPanel()+gamificationPanel()+
 '<div class="panel form-panel"><h3>Tiến độ theo bộ thẻ</h3>'+data.decks.map(d=>{const cards=data.cards.filter(c=>c.deckId===d.id),k=cards.filter(c=>c.reps>=2).length;return '<div class="deck-progress-row"><div class="meta"><span class="deck-stat-icon">'+deckIconMarkup(d)+'</span><b>'+esc(d.name)+'</b><span>'+k+'/'+cards.length+' thẻ</span></div><div class="track"><div class="fill" style="width:'+(cards.length?k/cards.length*100:0)+'%;background:'+d.color+'"></div></div></div>'}).join('')+'</div>';
}
function settingsPage(){
 return pageHead('Cài đặt','Tùy chỉnh trải nghiệm và sao lưu dữ liệu.')+
 '<div class="settings"><div class="panel form-panel"><h3>Trải nghiệm</h3><div class="setting"><div class="copy"><b>Giao diện tối</b><small>Giảm độ sáng khi học buổi tối</small></div><button class="secondary-btn" id="toggle-theme">'+(data.theme==='dark'?'Đang bật':'Đang tắt')+'</button></div><div class="setting"><div class="copy"><b>Mục tiêu ôn tập mỗi ngày</b><small>Số lượt đánh giá flashcard</small></div><select id="daily-goal">'+[10,15,20,30,40,50,75,100].map(n=>'<option '+(data.dailyGoal===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div></div>'+
 '<div class="panel form-panel"><h3>Dữ liệu & sao lưu</h3><p class="sub">Flashcards và ảnh lưu trên PC. Xuất bản sao lưu định kỳ để tránh mất dữ liệu.</p><div class="data-actions"><button class="secondary-btn" id="export">↓ Xuất bản sao lưu JSON</button><button class="secondary-btn" id="import-btn">↑ Nhập bản sao lưu JSON</button><input id="import-file" type="file" accept=".json" class="hidden"></div><p class="notice">'+data.decks.length+' bộ thẻ · '+data.cards.length+' flashcards · '+data.logs.length+' lượt ôn tập</p></div></div>';
}

/* ---------- Deck settings and visual identity ---------- */
function openDeckModal(deckId){
 const existing=data.decks.find(d=>d.id===deckId);
 const d=existing||{id:null,name:'',subject:'Hóa học',icon:'⚗️',color:'#239b78',description:'',iconImage:null,settings:{dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false}};
 d.settings=Object.assign({dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false},d.settings||{});
 const subject=subjectInfo(d.subject);
 pendingDeckIconImage=safeDeckImage(d.iconImage);
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='editor-modal';
 modal.innerHTML='<div class="modal-card"><div class="modal-head"><div><div class="eyebrow">DECK CUSTOMIZATION</div><h2>'+(existing?'Tùy chỉnh bộ thẻ':'Tạo bộ thẻ mới')+'</h2></div><button class="icon-btn" id="close-modal">×</button></div>'+
 '<form id="deck-form"><label>Tên bộ thẻ<input class="field" id="deck-edit-name" maxlength="80" required value="'+esc(d.name)+'" placeholder="Ví dụ: Polymer – Hóa 12"></label>'+
 '<div class="form-grid"><label>Môn học<select id="deck-edit-subject">'+SUBJECTS.map(s=>'<option value="'+esc(s.name)+'" '+(d.subject===s.name?'selected':'')+'>'+s.icon+' '+esc(s.name)+'</option>').join('')+'</select></label><label>Màu chủ đạo<input type="color" class="field color-field" id="deck-edit-color" value="'+esc(d.color||subject.ink)+'"></label></div>'+
 '<label>Biểu tượng bộ thẻ</label><div class="icon-picker">'+ICONS.map(icon=>'<button type="button" class="icon-choice '+(icon===d.icon?'active':'')+'" data-icon-choice="'+esc(icon)+'">'+icon+'</button>').join('')+'</div>'+
 '<div class="deck-logo-uploader"><div class="deck-logo-preview" id="deck-logo-preview">'+(pendingDeckIconImage?'<img src="'+pendingDeckIconImage+'" alt="Logo bộ thẻ">':'<span>'+esc(d.icon||subject.icon)+'</span>')+'</div><div class="deck-logo-controls"><b>Logo ảnh riêng</b><input class="field" id="deck-logo-file" type="file" accept="image/png,image/jpeg,image/webp"><button class="text-btn" type="button" id="deck-logo-remove">Gỡ logo ảnh</button><small>Ảnh được nén và lưu cục bộ cùng bộ thẻ.</small></div></div>'+
 '<label>Mô tả<input class="field" id="deck-edit-description" maxlength="160" value="'+esc(d.description||'')+'" placeholder="Mô tả ngắn về nội dung bộ thẻ"></label>'+
 '<div class="form-grid"><label>Mục tiêu ôn mỗi ngày<input class="field" type="number" min="1" max="200" id="deck-daily-goal" value="'+Number(d.settings.dailyGoal||20)+'"></label><label>Số thẻ tối đa mỗi phiên<input class="field" type="number" min="1" max="200" id="deck-session-limit" value="'+Number(d.settings.sessionLimit||20)+'"></label></div>'+
 '<div class="form-grid"><label>Chế độ ôn mặc định<select id="deck-practice-mode">'+MODES.map(m=>'<option value="'+m.id+'" '+(d.settings.mode===m.id?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></label><label>Thứ tự thẻ<select id="deck-practice-order"><option value="random" '+(d.settings.order==='random'?'selected':'')+'>Trộn ngẫu nhiên</option><option value="deck" '+(d.settings.order==='deck'?'selected':'')+'>Theo thứ tự bộ thẻ</option><option value="due" '+(d.settings.order==='due'?'selected':'')+'>Ưu tiên thẻ đến hạn</option></select></label></div>'+
 '<div class="form-grid"><label class="check-setting"><input type="checkbox" id="deck-due-only" '+(d.settings.dueOnly?'checked':'')+'> Chỉ ôn thẻ đến hạn</label><label class="check-setting"><input type="checkbox" id="deck-weak-only" '+(d.settings.weakOnly?'checked':'')+'> Chỉ ôn thẻ còn yếu</label></div>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Hủy</button><button class="primary-btn">Lưu bộ thẻ</button></div></form></div>';
 document.body.appendChild(modal);let selectedIcon=d.icon||subject.icon;
 const logoFile=modal.querySelector('#deck-logo-file'),logoPreview=modal.querySelector('#deck-logo-preview');
 logoFile.onchange=async()=>{const file=logoFile.files[0];if(!file)return;try{pendingDeckIconImage=await compressImage(file);logoPreview.innerHTML='<img src="'+pendingDeckIconImage+'" alt="Logo bộ thẻ">'}catch(error){notify(error.message)}};
 modal.querySelector('#deck-logo-remove').onclick=()=>{pendingDeckIconImage=null;logoFile.value='';logoPreview.innerHTML='<span>'+esc(selectedIcon)+'</span>'};
 modal.querySelectorAll('[data-icon-choice]').forEach(b=>b.onclick=()=>{selectedIcon=b.dataset.iconChoice;modal.querySelectorAll('[data-icon-choice]').forEach(x=>x.classList.toggle('active',x===b))});
 const closeDeckModal=()=>{modal.remove();pendingDeckIconImage=null};
 modal.querySelector('#close-modal').onclick=modal.querySelector('#cancel-modal').onclick=closeDeckModal;
 modal.addEventListener('click',e=>{if(e.target===modal)closeDeckModal()});
 modal.querySelector('#deck-form').onsubmit=e=>{
  e.preventDefault();
  const name=modal.querySelector('#deck-edit-name').value.trim(),sub=modal.querySelector('#deck-edit-subject').value;
  const obj={id:d.id||uid(),name,subject:sub,icon:selectedIcon,iconImage:pendingDeckIconImage,color:modal.querySelector('#deck-edit-color').value,description:modal.querySelector('#deck-edit-description').value.trim(),settings:{dailyGoal:Math.max(1,Number(modal.querySelector('#deck-daily-goal').value)||20),sessionLimit:Math.max(1,Number(modal.querySelector('#deck-session-limit').value)||20),mode:modal.querySelector('#deck-practice-mode').value,order:modal.querySelector('#deck-practice-order').value,dueOnly:modal.querySelector('#deck-due-only').checked,weakOnly:modal.querySelector('#deck-weak-only').checked},createdAt:d.createdAt||now()};
  if(existing){Object.assign(existing,obj)}else{data.decks.push(obj);data.studyPrefs.selectedDeckIds.push(obj.id);data.studyPrefs.selectionConfigured=true}
  save();modal.remove();pendingDeckIconImage=null;render();notify(existing?'Đã cập nhật bộ thẻ.':'Đã tạo bộ thẻ mới.');
 };
}
function drawOcclusionCanvas(canvas,masks,activeRect){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const draw=(mask,index,isActive=false)=>{
  const x=mask.x*canvas.width,y=mask.y*canvas.height,w=mask.w*canvas.width,h=mask.h*canvas.height;
  ctx.fillStyle=isActive?'rgba(42,105,220,.45)':'rgba(235,113,44,.82)';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#fff';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(String(index+1),x+w/2,y+h/2);
 };
 (masks||[]).forEach((mask,index)=>draw(mask,index));
 if(activeRect){
  const x=Math.min(activeRect.x,activeRect.x+activeRect.w),y=Math.min(activeRect.y,activeRect.y+activeRect.h);
  const w=Math.abs(activeRect.w),h=Math.abs(activeRect.h);
  ctx.fillStyle='rgba(42,105,220,.3)';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#2a69dc';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
 }
}
function imageOcclusionStudyMarkup(card,reveal=false){
 const occlusion=card?.occlusion;
 const imageData=occlusion?.imageData||data.occlusionAssets?.[occlusion?.assetId]||'';
 if(!imageData||!Array.isArray(occlusion.masks))return '';
 const image=esc(imageData);
 if(reveal)return '<div class="occlusion-study-image"><img src="'+image+'" alt="Sơ đồ đã mở đáp án"></div>';
 const mask=occlusion.masks[Number(occlusion.maskIndex)||0];
 if(!mask)return '<div class="occlusion-study-image"><img src="'+image+'" alt="Sơ đồ"></div>';
 return '<div class="occlusion-study-image"><img src="'+image+'" alt="Sơ đồ có vùng che"><div class="occlusion-mask" style="left:'+(mask.x*100)+'%;top:'+(mask.y*100)+'%;width:'+(mask.w*100)+'%;height:'+(mask.h*100)+'%"><span>'+(Number(occlusion.maskIndex)+1)+'</span></div></div>';
}
function openOcclusionModal(){
 if(!data.decks.length){notify('Hãy tạo bộ thẻ trước khi tạo Image Occlusion.');return}
 let imageData=null,masks=[],drag=null,canvasSize={width:0,height:0};
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='occlusion-modal';
 modal.innerHTML='<div class="modal-card large occlusion-modal"><div class="modal-head"><div><div class="eyebrow">IMAGE OCCLUSION</div><h2>Tạo thẻ che ảnh</h2><p class="sub">Tải sơ đồ, bảng tuần hoàn, hình giải phẫu hoặc công thức, rồi vẽ các vùng cần che.</p></div><button class="icon-btn" id="occlusion-close">×</button></div>'+
 '<label>Bộ thẻ lưu kết quả<select class="field" id="occlusion-deck">'+data.decks.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>').join('')+'</select></label>'+
 '<label>Chọn ảnh PNG / JPG / WEBP<input class="field" id="occlusion-file" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
 '<div class="occlusion-stage-wrap"><div id="occlusion-stage" class="occlusion-stage"><div class="occlusion-empty" id="occlusion-empty">Chưa có ảnh. Tải sơ đồ lên để bắt đầu vẽ vùng che.</div><img id="occlusion-preview" alt="Ảnh gốc" hidden><canvas id="occlusion-canvas" hidden></canvas></div></div>'+
 '<div class="occlusion-actions"><span id="occlusion-count">0 vùng đã đánh dấu</span><button class="secondary-btn" id="occlusion-undo" type="button">Hoàn tác vùng cuối</button><button class="secondary-btn" id="occlusion-clear" type="button">Xóa tất cả vùng</button></div>'+
 '<label>Câu hỏi cho mỗi vùng<input class="field" id="occlusion-question" value="Phần được che trong hình là gì?"></label>'+
 '<label>Đáp án từng vùng (mỗi dòng một đáp án)<textarea class="field" id="occlusion-labels" rows="4" placeholder="Ví dụ: Anot&#10;Catot&#10;Cầu muối"></textarea></label>'+
 '<label>Tags / chương<input class="field" id="occlusion-tags" placeholder="Ví dụ: điện phân, chương 5"></label>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="occlusion-cancel">Hủy</button><button type="button" class="primary-btn" id="occlusion-save">Tạo flashcard theo từng vùng che</button></div></div>';
 document.body.appendChild(modal);
 const $m=selector=>modal.querySelector(selector);
 const img=$m('#occlusion-preview'),canvas=$m('#occlusion-canvas');
 const close=()=>modal.remove();
 $m('#occlusion-close').onclick=$m('#occlusion-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close()});
 function refresh(){
  $m('#occlusion-count').textContent=masks.length+' vùng đã đánh dấu';
  drawOcclusionCanvas(canvas,masks,null);
 }
 function resizeCanvas(){
  if(!img.complete||!img.naturalWidth)return;
  canvas.width=Math.max(1,Math.round(img.clientWidth));
  canvas.height=Math.max(1,Math.round(img.clientHeight));
  canvas.style.width=img.clientWidth+'px';canvas.style.height=img.clientHeight+'px';
  canvasSize={width:canvas.width,height:canvas.height};refresh();
 }
 $m('#occlusion-file').onchange=async event=>{
  const file=event.target.files[0];if(!file)return;
  try{
   imageData=await compressImage(file);masks=[];
   img.onload=()=>{img.hidden=false;canvas.hidden=false;$m('#occlusion-empty').hidden=true;resizeCanvas()};
   img.src=imageData;
  }catch(error){notify(error.message)}
 };
 canvas.addEventListener('pointerdown',event=>{
  if(!imageData)return;
  const rect=canvas.getBoundingClientRect();
  drag={x:(event.clientX-rect.left)/canvasSize.width,y:(event.clientY-rect.top)/canvasSize.height};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!drag)return;
  const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/canvasSize.width,y=(event.clientY-rect.top)/canvasSize.height;
  drawOcclusionCanvas(canvas,masks,{x:drag.x*canvasSize.width,y:drag.y*canvasSize.height,w:(x-drag.x)*canvasSize.width,h:(y-drag.y)*canvasSize.height});
 });
 canvas.addEventListener('pointerup',event=>{
  if(!drag)return;
  const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/canvasSize.width,y=(event.clientY-rect.top)/canvasSize.height;
  const left=Math.max(0,Math.min(drag.x,x)),top=Math.max(0,Math.min(drag.y,y));
  const width=Math.min(1-left,Math.abs(x-drag.x)),height=Math.min(1-top,Math.abs(y-drag.y));
  if(width>.015&&height>.015)masks.push({x:left,y:top,w:width,h:height});
  drag=null;refresh();
 });
 $m('#occlusion-undo').onclick=()=>{masks.pop();refresh()};
 $m('#occlusion-clear').onclick=()=>{masks=[];refresh()};
 $m('#occlusion-save').onclick=()=>{
  if(!imageData||!masks.length){notify('Hãy tải ảnh và vẽ ít nhất một vùng cần che.');return}
  const deckId=$m('#occlusion-deck').value;
  const questionPrefix=$m('#occlusion-question').value.trim()||'Phần được che trong hình là gì?';
  const labels=$m('#occlusion-labels').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const tags=$m('#occlusion-tags').value.split(',').map(x=>x.trim()).filter(Boolean);
  const maskCopies=masks.map(mask=>({...mask}));
  const assetId='occlusion-'+uid();data.occlusionAssets[assetId]=imageData;
  masks.forEach((mask,index)=>{
   const answer=labels[index]||('Vùng được đánh dấu số '+(index+1));
   data.cards.unshift({
    id:uid(),deckId,question:questionPrefix+' (vùng '+(index+1)+')',answer,
    tags:['Image Occlusion',...tags].slice(0,12),image:null,answerImage:null,
    occlusion:{assetId:assetId,masks:maskCopies,maskIndex:index},preferredMode:'flashcard',chapter:tags.find(tag=>/chương|bài|phần/i.test(tag))||'',difficulty:'medium',
    createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0
   });
  });
  save();close();render();notify('Đã tạo '+masks.length+' thẻ che ảnh trong bộ thẻ.');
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
 '<label>Chương<input class="field" id="edit-card-chapter" maxlength="100" value="'+esc(c.chapter||'')+'" placeholder="Ví dụ: Chương 2 – Nhiệt học"></label>'+
 '<label>Tags (ngăn cách bằng dấu phẩy)<input class="field" id="edit-card-tags" value="'+esc((c.tags||[]).join(', '))+'"></label>'+
 '<label>Kiểu thẻ<select class="field" id="edit-card-mode"><option value="flashcard">Flashcard thông thường</option><option value="mcq">Trắc nghiệm nhiều lựa chọn</option><option value="cloze">Điền khuyết</option><option value="tf">Đúng / Sai</option><option value="tf_multi">Đúng / Sai nhiều ý</option></select></label>'+
 '<div id="manual-mode-fields"></div>'+
 '<div class="form-grid">'+imageField('question-image','Ảnh ở mặt trước')+imageField('answer-image','Ảnh ở mặt sau')+'</div>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Hủy</button><button class="primary-btn">Lưu flashcard</button></div></form></div>';
 document.body.appendChild(modal);
 const modeSelect=modal.querySelector('#edit-card-mode');
 const modeFields=modal.querySelector('#manual-mode-fields');
 modeSelect.value=['flashcard','mcq','cloze','tf','tf_multi'].includes(c.preferredMode)?c.preferredMode:'flashcard';
 const modeValues={
  mcq:(Array.isArray(c.choices)?c.choices:[]).join('\n'),
  cloze:c.clozeText||'',
  tfStatement:c.tfStatement||'',
  tfAnswer:c.tfAnswer||'Đúng',
  statements:(Array.isArray(c.statements)?c.statements:[]).join('\n'),
  statementTruth:Array.isArray(c.statementTruth)?c.statementTruth.slice(0,4):[],
  tfTarget:c.tfTarget||'correct'
 };
 function rememberModeFields(){
  const choices=modal.querySelector('#edit-card-choices');
  const cloze=modal.querySelector('#edit-card-cloze');
  const statement=modal.querySelector('#edit-card-statement');
  const answer=modal.querySelector('#edit-card-tf-answer');
  const statements=modal.querySelector('#edit-card-statements');
  const target=modal.querySelector('#edit-card-tf-target');
  if(choices)modeValues.mcq=choices.value;
  if(cloze)modeValues.cloze=cloze.value;
  if(statement)modeValues.tfStatement=statement.value;
  if(answer)modeValues.tfAnswer=answer.value;
  if(statements)modeValues.statements=statements.value;
  if(target)modeValues.tfTarget=target.value;
  const truthFields=[...modal.querySelectorAll('[data-manual-truth]')];
  if(truthFields.length)modeValues.statementTruth=truthFields.map(field=>field.value===''?null:field.value==='true');
 }
 function renderModeFields(){
  const mode=modeSelect.value;
  if(mode==='mcq'){
   modeFields.innerHTML='<div class="manual-type-box"><b>Các lựa chọn trắc nghiệm</b><p class="sub">Mỗi dòng là một lựa chọn. Phải có từ 2 đến 5 lựa chọn và một lựa chọn phải trùng chính xác với đáp án ở Mặt sau.</p><textarea class="field" id="edit-card-choices" rows="5" placeholder="A. ...&#10;B. ...&#10;C. ...&#10;D. ...">'+esc(modeValues.mcq)+'</textarea></div>';
  }else if(mode==='cloze'){
   modeFields.innerHTML='<div class="manual-type-box"><b>Câu có chỗ trống</b><p class="sub">Nhập câu đầy đủ và đặt vị trí cần điền bằng ít nhất 3 dấu gạch dưới hoặc {{blank}}. Đáp án ở Mặt sau là phần còn thiếu.</p><textarea class="field" id="edit-card-cloze" rows="3" placeholder="Ví dụ: Định luật Boyle: pV = ______">'+esc(modeValues.cloze)+'</textarea></div>';
  }else if(mode==='tf_multi'){
   const truthFields=Array.from({length:4},(_,index)=>{
    const truth=modeValues.statementTruth[index];
    return '<label class="draft-statement"><span>Ý '+(index+1)+' là</span><select class="field" data-manual-truth="'+index+'"><option value="">Chưa đánh dấu</option><option value="true" '+(truth===true?'selected':'')+'>Đúng</option><option value="false" '+(truth===false?'selected':'')+'>Sai</option></select></label>';
   }).join('');
   modeFields.innerHTML='<div class="manual-type-box"><b>Bốn nhận định cần đánh giá</b><p class="sub">Nhập đúng 4 nhận định, mỗi nhận định một dòng, sau đó đánh dấu đúng/sai để ReMind chấm khi ôn tập.</p><textarea class="field" id="edit-card-statements" rows="5" placeholder="Ý 1...&#10;Ý 2...&#10;Ý 3...&#10;Ý 4...">'+esc(modeValues.statements)+'</textarea><label>Đề yêu cầu<select class="field" id="edit-card-tf-target"><option value="correct" '+(modeValues.tfTarget==='correct'?'selected':'')+'>Chọn các ý đúng</option><option value="incorrect" '+(modeValues.tfTarget==='incorrect'?'selected':'')+'>Chọn các ý sai</option></select></label>'+truthFields+'</div>';
  }else if(mode==='tf'){
   modeFields.innerHTML='<div class="manual-type-box"><b>Mệnh đề cần đánh giá</b><textarea class="field" id="edit-card-statement" rows="3" placeholder="Nhập một nhận định để người học chọn Đúng hoặc Sai">'+esc(modeValues.tfStatement)+'</textarea><label>Đáp án đúng<select class="field" id="edit-card-tf-answer"><option value="Đúng" '+(modeValues.tfAnswer==='Đúng'?'selected':'')+'>Đúng</option><option value="Sai" '+(modeValues.tfAnswer==='Sai'?'selected':'')+'>Sai</option></select></label><p class="sub">Mặt sau vẫn dùng làm phần giải thích / kiến thức đúng.</p></div>';
  }else{
   modeFields.innerHTML='<p class="notice manual-type-hint">Flashcard thông thường: người học đọc câu hỏi, tự trả lời rồi lật thẻ để xem đáp án.</p>';
  }
 }
 modeSelect.addEventListener('change',()=>{rememberModeFields();renderModeFields()});
 renderModeFields();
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
  rememberModeFields();
  const question=modal.querySelector('#edit-card-question').value.trim();
  const answer=modal.querySelector('#edit-card-answer').value.trim();
  const preferredMode=modeSelect.value;
  const special={choices:null,clozeText:'',tfStatement:'',tfAnswer:'',statements:[],statementTruth:[],tfTarget:'correct'};
  if(preferredMode==='mcq'){
   const choices=modeValues.mcq.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
   const unique=[...new Map(choices.map(value=>[normalizeAnswer(value),value])).values()];
   if(unique.length<2||unique.length>5||!unique.some(value=>normalizeAnswer(value)===normalizeAnswer(answer))){
    notify('Trắc nghiệm cần 2–5 lựa chọn; một lựa chọn phải trùng với đáp án ở Mặt sau.');return;
   }
   special.choices=unique;
  }else if(preferredMode==='cloze'){
   if(!/(?:_{3,}|\{\{blank\}\})/i.test(modeValues.cloze)){
    notify('Câu điền khuyết phải có chỗ trống bằng ___ hoặc {{blank}}.');return;
   }
   if(answer.split(/\s+/).filter(Boolean).length<1||answer.split(/\s+/).filter(Boolean).length>3){
    notify('Phần bị ẩn chỉ được có từ 1 đến 3 từ.');return;
   }
   special.clozeText=modeValues.cloze.trim();
  }else if(preferredMode==='tf'){
   if(!modeValues.tfStatement.trim()){
    notify('Hãy nhập mệnh đề cần đánh giá Đúng / Sai.');return;
   }
   special.tfStatement=modeValues.tfStatement.trim();
   special.tfAnswer=modeValues.tfAnswer;
  }else if(preferredMode==='tf_multi'){
   const statements=modeValues.statements.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
   if(statements.length!==4||modeValues.statementTruth.length!==4||modeValues.statementTruth.some(value=>value===null||value===undefined)){
    notify('Đúng/Sai nhiều ý cần đúng 4 nhận định và đánh dấu đủ Đúng hoặc Sai cho từng ý.');return;
   }
   special.statements=statements;
   special.statementTruth=modeValues.statementTruth;
   special.tfTarget=modeValues.tfTarget;
  }
  const obj={id:c.id||uid(),deckId:modal.querySelector('#edit-card-deck').value,question,answer,chapter:modal.querySelector('#edit-card-chapter').value.trim(),tags:modal.querySelector('#edit-card-tags').value.split(',').map(x=>x.trim()).filter(Boolean),preferredMode,choices:special.choices,clozeText:special.clozeText,tfStatement:special.tfStatement,tfAnswer:special.tfAnswer,statements:special.statements,statementTruth:special.statementTruth,tfTarget:special.tfTarget,image:pendingImage,answerImage:pendingAnswerImage,createdAt:c.createdAt||now(),dueAt:c.dueAt||now(),interval:c.interval||0,ease:c.ease||2.5,reps:c.reps||0,lapses:c.lapses||0};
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
function clearSessionCountdown(){
 if(sessionTimerHandle){clearInterval(sessionTimerHandle);sessionTimerHandle=null}
}
function formatCountdown(milliseconds){
 const seconds=Math.max(0,Math.ceil(milliseconds/1000));
 const minutes=Math.floor(seconds/60),remaining=seconds%60;
 return String(minutes).padStart(2,'0')+':'+String(remaining).padStart(2,'0');
}
function pomodoroSettings(mode){return window.ReMindStudyUtils.getPomodoroSettings(mode);}

function sessionTimerText(){
 if(!session)return '';
 if(session.pomodoroMode&&session.pomodoroMode!=='off'){
  const remaining=Number(session.phaseDeadline||0)-now();
  const label=session.pomodoroPhase==='work'?'Tập trung':session.pomodoroPhase==='long_break'?'Nghỉ dài':'Nghỉ ngắn';
  return (session.pomodoroPhase==='work'?'⏱ ':'☕ ')+formatCountdown(remaining)+' · '+label;
 }
 return session.deadline?'⏱ '+formatCountdown(session.deadline-now()):'';
}
function updateSessionCountdown(){
 if(!session)return;
 const currentTime=now();
 if(session.deadline&&currentTime>=session.deadline){
  clearSessionCountdown();session.goalExpired=true;session.index=session.cards.length;
  notify('Đã hết thời gian mục tiêu. Phiên ôn tập được tổng kết.');render();return;
 }
 if(session.pomodoroMode&&session.pomodoroMode!=='off'&&session.phaseDeadline&&currentTime>=session.phaseDeadline){
  const config=pomodoroSettings(session.pomodoroMode);
  if(session.pomodoroPhase==='work'){
   session.pomodoroRound=(Number(session.pomodoroRound)||0)+1;
   const isLongBreak=session.pomodoroRound%4===0;
   session.pomodoroPhase=isLongBreak?'long_break':'short_break';
   session.phaseDeadline=currentTime+(isLongBreak?config.longBreak:config.shortBreak)*60000;
   notify(isLongBreak?'Đã hoàn thành 4 vòng. Nghỉ dài 15 phút nhé!':'Đã hết một vòng tập trung. Nghỉ ngắn một chút nhé!');
  }else{
   session.pomodoroPhase='work';
   session.phaseDeadline=currentTime+config.work*60000;
   notify('Hết giờ nghỉ. Quay lại phiên học nào!');
  }
 }
 const el=$('#session-countdown');
 if(el)el.textContent=sessionTimerText();
}
function startSessionCountdown(){
 clearSessionCountdown();
 if(!session||session.goalExpired||(!session.deadline&&!session.phaseDeadline))return;
 updateSessionCountdown();
 sessionTimerHandle=setInterval(updateSessionCountdown,1000);
}
function startSession(preferredDeckId){
 const ids=preferredDeckId?[preferredDeckId]:getSelectedDeckIds();
 if(!ids.length){notify('Hãy chọn ít nhất một bộ thẻ để bắt đầu ôn tập.');return}
 const deck=preferredDeckId?data.decks.find(d=>d.id===preferredDeckId):(ids.length===1?data.decks.find(d=>d.id===ids[0]):null);
 const p=deck?Object.assign({},data.studyPrefs,deck.settings||{}):data.studyPrefs;
 let list=deckCards(ids);
 if(p.dueOnly){const dueCards=list.filter(c=>c.dueAt<=now());if(dueCards.length)list=dueCards;else notify('Không có thẻ đến hạn. Đang chuyển sang toàn bộ thẻ của bộ đã chọn.')}
 if(p.weakOnly){
  const weak=list.filter(c=>Number(c.reps||0)===0||Number(c.lapses||0)>0||Number(c.ease||2.5)<2.3||Number(c.fsrs?.difficulty||0)>=7||Number(c.fsrs?.stability||99)<1);
  if(weak.length)list=weak;else notify('Chưa có thẻ yếu. Đang ôn toàn bộ bộ thẻ.');
 }
 if(p.order==='due')list.sort((a,b)=>(a.dueAt||0)-(b.dueAt||0));
 else if(p.order==='random')list=shuffle(list);
 else list.sort((a,b)=>ids.indexOf(a.deckId)-ids.indexOf(b.deckId));
 const fallbackCount=deck?Number(deck.settings?.sessionLimit||p.questionCount||20):Number(p.questionCount||20);
 const count=Math.max(1,Math.min(200,Number(p.goalCount)||fallbackCount));
 list=list.slice(0,Math.max(1,count));
 if(!list.length){notify('Bộ thẻ này chưa có flashcard.');return}
 if(deck)deck.lastOpened=now();
 const goalMinutes=Math.max(0,Math.min(240,Number(p.goalMinutes)||0));
 const sessionStart=now();
 session={cards:list.map(c=>c.id),deckIds:ids.slice(),mixDecks:ids.length>1,index:0,mode:p.mode||'mixed',correct:0,wrong:0,done:0,points:0,maxPoints:0,questionStartedAt:sessionStart,startedAt:sessionStart,goalCount:count,goalMinutes,deadline:goalMinutes?sessionStart+goalMinutes*60000:0,pomodoroMode:p.pomodoroMode||'off',pomodoroPhase:'work',pomodoroRound:0,phaseDeadline:(p.pomodoroMode&&p.pomodoroMode!=='off')?sessionStart+pomodoroSettings(p.pomodoroMode).work*60000:0};
 studyIndex=0;showAnswer=false;activeQuiz=null;quizState=null;save();go('study');
}
const getCurrentCard=()=>session?.cards?.length?data.cards.find(c=>c.id===session.cards[session.index]):null;
function actualMode(){if(session.mode!=='mixed')return session.mode;const preferred=getCurrentCard()?.preferredMode;if(['flashcard','mcq','cloze','tf','tf_multi'].includes(preferred))return preferred;return ['flashcard','mcq','cloze','tf'][session.index%4]}
function makeFalseStatement(answer){
 const text=String(answer||'');
 const swaps=[
  [/nhường electron/i,'nhận electron'],[/nhận electron/i,'nhường electron'],
  [/tăng số oxi hóa/i,'giảm số oxi hóa'],[/giảm số oxi hóa/i,'tăng số oxi hóa'],
  [/chất khử/i,'chất oxi hóa'],[/chất oxi hóa/i,'chất khử'],
  [/nóng chảy/i,'đông đặc'],[/đông đặc/i,'nóng chảy'],
  [/bay hơi/i,'ngưng tụ'],[/ngưng tụ/i,'bay hơi'],
  [/\banot\b/i,'catot'],[/\bcatot\b/i,'anot'],
  [/tỏa nhiệt/i,'thu nhiệt'],[/thu nhiệt/i,'tỏa nhiệt'],
  [/đồng biến/i,'nghịch biến'],[/nghịch biến/i,'đồng biến'],
  [/lớn hơn/i,'nhỏ hơn'],[/nhỏ hơn/i,'lớn hơn'],
  [/cao hơn/i,'thấp hơn'],[/thấp hơn/i,'cao hơn'],
  [/tăng lên/i,'giảm xuống'],[/giảm xuống/i,'tăng lên'],
  [/môi trường axit/i,'môi trường bazơ'],[/môi trường bazơ/i,'môi trường axit']
 ];
 for(const [pattern,replacement] of swaps){
  const match=text.match(pattern);
  if(match){
   const first=match[0][0],fixed=first===first.toUpperCase()?replacement[0].toUpperCase()+replacement.slice(1):replacement;
   return text.replace(pattern,fixed);
  }
 }
 if(/^\s*có\b/i.test(text))return text.replace(/^\s*có\b/i,'Không có');
 if(/^\s*không có\b/i.test(text))return text.replace(/^\s*không có\b/i,'Có');
 const number=text.match(/(?<![\p{L}\d])([+−-]?\d+(?:[.,]\d+)?)(?![\p{L}\d])/u);
 if(number){
  const value=Number(number[1].replace('−','-').replace(',','.'));
  if(Number.isFinite(value)&&Math.abs(value)<100000){
   const changed=String(Number((value+(value<0?-1:1)).toFixed(4)));
   return text.slice(0,number.index)+changed.replace('-',number[1].startsWith('−')?'−':'-')+text.slice(number.index+number[1].length);
  }
 }
 return null;
}
function makeQuiz(card,mode){
 const selectedIds=session?.cards?.map(id=>data.cards.find(c=>c.id===id)?.deckId).filter(Boolean)||[card.deckId];
 const pool=data.cards.filter(c=>c.id!==card.id&&selectedIds.includes(c.deckId)&&normalizeAnswer(c.answer)!==normalizeAnswer(card.answer));
 if(mode==='mcq'){
  const authoredChoices=Array.isArray(card.choices)?card.choices.map(value=>String(value||'').trim()).filter(Boolean):[];
  const uniqueAuthored=[...new Map(authoredChoices.map(value=>[normalizeAnswer(value),value])).values()];
  if(uniqueAuthored.length>=2&&uniqueAuthored.some(value=>normalizeAnswer(value)===normalizeAnswer(card.answer))){
   return {mode,question:card.question,choices:shuffle(uniqueAuthored),correct:card.answer};
  }
  const deck=data.decks.find(d=>d.id===card.deckId);
  const same=pool.filter(c=>c.deckId===card.deckId);
  const sameSubject=pool.filter(c=>c.deckId!==card.deckId&&data.decks.find(d=>d.id===c.deckId)?.subject===deck?.subject);
  const other=pool.filter(c=>c.deckId!==card.deckId&&!sameSubject.includes(c));
  const distractors=[],seen=new Set([normalizeAnswer(card.answer)]);
  for(const candidate of shuffle([...same,...sameSubject,...other])){
   const value=String(candidate.answer||'').trim(),key=normalizeAnswer(value);
   if(!value||!key||seen.has(key))continue;
   seen.add(key);distractors.push(value);
   if(distractors.length===3)break;
  }
  const choices=shuffle([card.answer,...distractors]);
  if(choices.length<2)return makeQuiz(card,'cloze');
  return {mode,question:card.question,choices,correct:card.answer};
 }
 if(mode==='tf_multi'){
  const statements=Array.isArray(card.statements)?card.statements:[];
  const truth=Array.isArray(card.statementTruth)?card.statementTruth:[];
  const target=card.tfTarget==='incorrect'?false:true;
  const items=shuffle(statements.map((text,index)=>({id:index,text,isTarget:truth[index]===target})));
  const correctIds=items.filter(item=>item.isTarget).map(item=>item.id).sort((a,b)=>a-b);
  return {mode,question:card.question||'Chọn các ý '+(target?'đúng':'sai')+'.',items,correctIds,target};
 }
 if(mode==='tf'){
  if(card.tfStatement&&['Đúng','Sai'].includes(card.tfAnswer)){
   return {mode,question:card.question,statement:card.tfStatement,correct:card.tfAnswer,isTrue:card.tfAnswer==='Đúng',correctAnswer:card.answer};
  }
  const falseAnswer=makeFalseStatement(card.answer);
  if(!falseAnswer)return makeQuiz(card,'cloze');
  const isTrue=Math.random()>=.5;
  return {mode,question:card.question,statement:isTrue?card.answer:falseAnswer,correct:isTrue?'Đúng':'Sai',isTrue,correctAnswer:card.answer};
 }
 if(mode==='cloze'){
  if(card.clozeText&&/(?:_{3,}|\{\{blank\}\})/i.test(card.clozeText)){
   const blank=card.clozeText.replace(/(?:_{3,}|\{\{blank\}\})/i,'________');
   const full=card.clozeText.replace(/(?:_{3,}|\{\{blank\}\})/i,card.answer);
   return {mode,question:card.question,blank,correct:card.answer,full};
  }
  const words=card.answer.match(/[\p{L}\d][\p{L}\d-]{2,}/gu)||[];
  const candidates=words.filter(w=>w.length>=4&&!/^(trong|được|không|chất|phản|ứng|những|thành|phần|hoặc|với|của|các|một|như|đây|này)$/i.test(w));
  const token=candidates.sort((a,b)=>b.length-a.length)[0];
  if(!token)return {mode:'cloze',question:card.question,blank:'________',correct:card.answer,full:card.answer};
  return {mode,question:card.question,blank:card.answer.replace(token,'________'),correct:token,full:card.answer};
 }
 return {mode,question:card.question};
}
function renderStudy(){
 if(!session)return '<div class="empty"><h3>Chưa có phiên ôn tập</h3><button class="primary-btn" data-go="overview">Chọn bộ thẻ để ôn</button></div>';
 if(session.index>=session.cards.length)return renderSessionSummary();
 const card=getCurrentCard();if(!card){session.index++;return renderStudy()}
 const mode=actualMode();if(mode!=='flashcard'&&!activeQuiz)activeQuiz=makeQuiz(card,mode);const q=activeQuiz||{mode:'flashcard'};const questionMode=q.mode||mode;
 const progress=Math.round(session.index/session.cards.length*100);
 const photo=(!showAnswer||mode!=='flashcard')?(card.occlusion?imageOcclusionStudyMarkup(card,false):(card.image?'<img class="study-image" src="'+card.image+'" alt="Ảnh câu hỏi">':'')):'';
 const answerPhoto=showAnswer?(card.occlusion?imageOcclusionStudyMarkup(card,true):(card.answerImage?'<img class="study-image" src="'+card.answerImage+'" alt="Ảnh đáp án">':'')):'';
 let body='';
 if(questionMode==='flashcard'){
  body='<div class="flashcard-v2"><div class="flash-top"><span class="card-label">FLASHCARD</span><span class="meta">'+esc(deckName(card.deckId))+'</span></div><div class="flash-body">'+(!showAnswer?photo:'')+'<h2>'+esc(showAnswer?card.answer:card.question)+'</h2>'+(showAnswer?answerPhoto:'')+'</div><div class="flash-foot"><span>'+(showAnswer?'Bạn nhớ được đến đâu?':'Hãy tự trả lời trước khi lật thẻ')+'</span><button class="primary-btn" id="flip-card">'+(showAnswer?'Quay lại câu hỏi':'Hiện đáp án')+' ↻</button></div></div>'+
  (showAnswer?'<div class="rating-instruction">Tự đánh giá mức độ ghi nhớ. FSRS sẽ tự tính khoảng cách ôn tiếp theo dựa trên lịch sử của từng thẻ.</div><div class="rating-grid"><button class="rate again" data-review="again" '+(session.pendingReview?'disabled':'')+'>Chưa nhớ<small>0 điểm · Ôn lại sớm</small></button><button class="rate hard" data-review="hard" '+(session.pendingReview?'disabled':'')+'>Còn khó<small>1 điểm · Tăng nhẹ khoảng ôn</small></button><button class="rate good" data-review="good" '+(session.pendingReview?'disabled':'')+'>Đã nhớ<small>2 điểm · Khoảng ôn tiêu chuẩn</small></button><button class="rate easy" data-review="easy" '+(session.pendingReview?'disabled':'')+'>Rất dễ<small>3 điểm · Dãn khoảng ôn</small></button></div>':'');
 }else if(questionMode==='mcq'){
  body='<div class="quiz-card">'+photo+'<span class="card-label">TRẮC NGHIỆM · CHỌN 1 ĐÁP ÁN</span><h2>'+esc(q.question)+'</h2><div class="choice-list">'+q.choices.map((x,i)=>'<button class="choice '+(quizState?(x===q.correct?'correct':x===quizState.selected?'incorrect':''):'')+'" data-choice="'+i+'" '+(quizState?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+esc(x)+'</button>').join('')+'</div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+' <small>Đáp án: '+esc(q.correct)+'</small></div>':'')+'</div>';
 }else if(questionMode==='tf_multi'){
  const selected=Array.isArray(quizState?.selected)?quizState.selected:[];
  body='<div class="quiz-card multi-select-quiz">'+photo+'<span class="card-label">ĐÚNG / SAI · CHỌN NHIỀU Ý</span><h2>'+esc(q.question)+'</h2><p class="quiz-instruction">Chọn tất cả các nhận định phù hợp. Có thể chọn nhiều đáp án.</p><div class="tf-multi-list">'+q.items.map((item,i)=>{
   const isSelected=selected.includes(item.id),isCorrect=quizState&&q.correctIds.includes(item.id);
   return '<label class="tf-multi-option '+(quizState?(isCorrect?'correct':(isSelected?'incorrect':'')):'')+'"><input type="checkbox" data-tf-multi="'+item.id+'" '+(isSelected?'checked':'')+' '+(quizState?'disabled':'')+'><span class="tf-multi-letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(item.text)+'</span>'+(quizState?'<span class="tf-multi-mark">'+(isCorrect?'✓':isSelected?'✕':'')+'</span>':'')+'</label>';
  }).join('')+'</div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+'<small>Các ý cần chọn: '+(q.items.filter(item=>q.correctIds.includes(item.id)).map(item=>String.fromCharCode(65+q.items.indexOf(item))).join(', ')||'Không có ý nào')+'</small></div>':'<button class="primary-btn check-multi-answer" id="check-tf-multi">Kiểm tra lựa chọn</button>')+'</div>';
 }else if(questionMode==='cloze'){
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐIỀN KHUYẾT · LÍ THUYẾT</span><h2>'+esc(q.question)+'</h2><div class="cloze-text">'+esc(q.blank).replace('________','<span class="blank-slot">________</span>')+'</div><input class="field cloze-input" id="cloze-answer" placeholder="Nhập từ hoặc cụm từ còn thiếu..." '+(quizState?'disabled':'')+'>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+'<small>Đáp án: '+esc(q.correct)+' · Đầy đủ: '+esc(q.full)+'</small></div>':'<button class="primary-btn" id="check-cloze">Kiểm tra đáp án</button>')+'</div>';
 }else{
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐÚNG / SAI · LÍ THUYẾT</span><h2>'+esc(q.question)+'</h2><div class="statement-box">'+esc(q.statement)+'</div><div class="tf-actions"><button class="tf-btn true" data-tf="Đúng" '+(quizState?'disabled':'')+'>✓ Đúng</button><button class="tf-btn false" data-tf="Sai" '+(quizState?'disabled':'')+'>✕ Sai</button></div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+'<small>Đáp án: '+esc(q.correct)+' · Kiến thức đúng: '+esc(card.answer)+'</small></div>':'')+'</div>';
 }
 return pageHead('Phiên ôn tập',(session.mixDecks?(session.deckIds.length+' bộ thẻ trộn chung'): 'Bộ thẻ đã chọn')+' · '+(session.index+1)+' / '+session.cards.length,'<button class="secondary-btn" id="end-session">Kết thúc</button>')+
 '<div class="session-progress"><div class="progress-track"><i style="width:'+progress+'%"></i></div><span>'+session.correct+' đúng · '+session.wrong+' sai · '+(session.points||0)+' điểm</span>'+((session.deadline||session.phaseDeadline)?'<b id="session-countdown">'+sessionTimerText()+'</b>':'')+'</div>'+
 '<div class="study-focus"><div class="study-focus-main">'+body+
 (questionMode!=='flashcard'&&quizState?.assessed?'<button class="primary-btn next-question" id="next-question">Câu tiếp theo →</button>':'')+
 (questionMode!=='flashcard'&&quizState?quizReviewControls():'')+
 '<div class="controls"><button class="secondary-btn" id="skip-question">Bỏ qua câu này →</button><small>Dạng: '+({flashcard:'Flashcard',mcq:'Nhiều lựa chọn',cloze:'Điền khuyết',tf:'Đúng / Sai',tf_multi:'Đúng / Sai nhiều ý'}[questionMode])+'</small></div></div>'+
 '<aside class="panel study-side"><h3>Tiến độ phiên học</h3><div class="study-score"><b>'+session.correct+'</b><small>Đúng</small><b>'+session.wrong+'</b><small>Sai</small></div><div class="guide-row"><b>'+esc(deckName(card.deckId))+'</b><small>'+esc(card.tags.join(' · '))+'</small></div><button class="text-btn" id="shuffle-remaining">⤨ Trộn phần còn lại</button></aside></div>';
}
function renderSessionSummary(){
 clearSessionCountdown();
 const total=session.correct+session.wrong,pct=total?Math.round(session.correct/total*100):0;
 const points=Number(session.points||0),maxPoints=Number(session.maxPoints||0),scorePct=window.ReMindStudyUtils.getSessionPercent(points,maxPoints);
 return '<div class="session-summary"><div class="summary-icon">🎉</div><div class="eyebrow">SESSION COMPLETED</div><h2>Hoàn thành phiên ôn tập!</h2><p>Bạn đã hoàn thành '+session.done+' thẻ.</p><div class="summary-stats"><div><b>'+points+'/'+maxPoints+'</b><small>Điểm tự đánh giá</small></div><div><b>'+scorePct+'%</b><small>Điểm quy đổi</small></div><div><b>'+pct+'%</b><small>Độ chính xác</small></div></div><div class="score-note">Mỗi câu tối đa 3 điểm. Flashcard được tính theo mức tự đánh giá; câu trắc nghiệm, điền khuyết và đúng/sai được chấm theo kết quả trả lời.</div><button class="primary-btn" id="repeat-session">↻ Ôn tập lại</button> <button class="secondary-btn" data-go="overview">Về trang chủ</button></div>';
}
async function scheduleSmart(card,rating){
 const level=window.ReMindStudyUtils.getReviewLevel(rating);
 if(window.remindAPI && typeof window.remindAPI.scheduleFsrsReview==='function'){
  try{
   const result=await window.remindAPI.scheduleFsrsReview({cardState:card.fsrs||null,rating});
   card.fsrs=result.cardState;
   card.dueAt=Number(result.dueAt)||now()+86400000;
   card.interval=Math.max(0,Number(result.intervalDays)||0);
   card.stability=Number(result.stability)||0;
   card.difficulty=Number(result.difficulty)||5;
   card.ease=Math.max(1.3,Math.min(3.0,3.4-(Number(result.difficulty)||5)*0.2));
   card.reps=Number(result.reps)||0;
   card.lapses=Number(result.lapses)||0;
   card.lastReviewed=now();
   card.srsEngine='FSRS-7';
   return {engine:'FSRS-7',intervalDays:card.interval};
  }catch(error){
   console.warn('FSRS review failed, using local SM-2 fallback:',error);
   notify('FSRS tạm thời không khả dụng. Đang dùng SM-2 dự phòng cho thẻ này.');
  }
 }
 schedule(card,rating);
 card.srsEngine='SM-2+';
 return {engine:'SM-2+',intervalDays:card.interval};
}
function schedule(card,rating){
 let interval=Number(card.interval||0),ease=Number(card.ease||2.5);
 if(rating==='again'){interval=10/1440;card.reps=0;card.lapses=(card.lapses||0)+1;ease=Math.max(1.3,ease-.2)}
 else if(rating==='hard'){interval=Math.max(1,interval===0?1:interval*0.8);ease=Math.max(1.3,ease-.15);card.reps=(card.reps||0)+1}
 else if(rating==='good'){interval=interval===0?1:interval===1?3:interval*ease;card.reps=(card.reps||0)+1}
 else{interval=interval===0?4:interval===1?5:interval*ease*1.3;ease=Math.min(3,ease+.15);card.reps=(card.reps||0)+1}
 const difficulty=Math.max(1,Math.min(10,Number(card.difficulty||5)+(rating==='again'?1.0:rating==='hard'?0.45:rating==='easy'?-0.65:-0.2)));
 const difficultyFactor=1.15-(difficulty-1)*0.055;
 interval*=rating==='hard'?0.8:rating==='easy'?1.2:1;
 interval*=difficultyFactor;
 card.difficulty=difficulty;
 card.interval=Math.min(365,Math.max(10/1440,interval));
 card.ease=ease;card.dueAt=now()+card.interval*DAY;card.lastReviewed=now();
}
function logAnswer(card,rating,correct,points){
 const earned=Math.max(0,Math.min(3,Number(points??(correct?3:0))||0));
 session.points=(Number(session.points)||0)+earned;
 session.maxPoints=(Number(session.maxPoints)||0)+3;
 const elapsed=Math.max(0,now()-Number(session.questionStartedAt||now()));
 data.logs.push({
  id:uid(),cardId:card.id,rating,correct,points:earned,maxPoints:3,
  questionType:activeQuiz?.mode||actualMode(),durationMs:elapsed,reviewedAt:now()
 });
 if(correct===true)session.correct++;else if(correct===false)session.wrong++;
 session.done++;save();
}
function quizReviewControls(){
 if(!quizState)return '';
 if(quizState.pendingAssessment)return '<div class="quiz-self-review"><b>Đang lưu mức đánh giá và cập nhật lịch FSRS…</b></div>';
 if(quizState.assessed){
  const level=window.ReMindStudyUtils.getReviewLevel(quizState.selfRating);
  return '<div class="quiz-self-review done"><b>Đã tự đánh giá: '+esc(level.label)+'</b><span>+'+level.points+'/3 điểm · Đã cập nhật lịch ôn</span></div>';
 }
 return '<div class="quiz-self-review"><b>3. Tự đánh giá mức độ nắm chắc</b><small>Đáp án đã được kiểm tra ở trên. Chọn mức phù hợp với mức độ bạn thực sự hiểu và có thể tự nhắc lại.</small><div class="quiz-rating-actions"><button class="rate again" data-quiz-review="again" '+(quizState.pendingAssessment?'disabled':'')+'>Chưa nhớ<small>0 điểm</small></button><button class="rate hard" data-quiz-review="hard" '+(quizState.pendingAssessment?'disabled':'')+'>Còn khó<small>1 điểm</small></button><button class="rate good" data-quiz-review="good" '+(quizState.pendingAssessment?'disabled':'')+'>Đã nhớ<small>2 điểm</small></button><button class="rate easy" data-quiz-review="easy" '+(quizState.pendingAssessment?'disabled':'')+'>Rất dễ<small>3 điểm</small></button></div></div>';
}
function nextQuestion(){if(session?.pendingReview||quizState?.pendingAssessment)return;session.index++;session.questionStartedAt=now();showAnswer=false;activeQuiz=null;quizState=null;render()}
function submitMultiTfAnswer(){
 if(quizState)return;
 const selected=[...document.querySelectorAll('[data-tf-multi]:checked')].map(input=>Number(input.dataset.tfMulti));
 chooseQuizAnswer(selected);
}
function chooseQuizAnswer(answer){
 if(quizState)return;
 const card=getCurrentCard(),q=activeQuiz||makeQuiz(card,actualMode());activeQuiz=q;
 let isCorrect=false;
 if(q.mode==='mcq')isCorrect=answer===q.correct;
 else if(q.mode==='tf')isCorrect=answer===q.correct;
 else if(q.mode==='tf_multi'){
  const selected=[...new Set((Array.isArray(answer)?answer:[]).map(Number))].sort((a,b)=>a-b);
  const expected=(q.correctIds||[]).slice().sort((a,b)=>a-b);
  isCorrect=selected.length===expected.length&&selected.every((value,index)=>value===expected[index]);
  answer=selected;
 }else if(q.mode==='cloze')isCorrect=normalizeAnswer(answer)===normalizeAnswer(q.correct);
 quizState={...q,selected:answer,isCorrect,checked:true};
 render();
}
async function recordQuizAssessment(rating){
 if(!quizState||quizState.assessed||quizState.pendingAssessment)return;
 const card=getCurrentCard();if(!card)return;
 quizState={...quizState,pendingAssessment:true};render();
 const level=window.ReMindStudyUtils.getReviewLevel(rating);
 await scheduleSmart(card,rating);
 logAnswer(card,rating,quizState.isCorrect,level.points);
 quizState={...quizState,pendingAssessment:false,assessed:true,selfRating:rating};
 render();
}
async function recordFlashcardReview(rating){
 if(!showAnswer||session?.pendingReview)return;
 const card=getCurrentCard();if(!card)return;
 session.pendingReview=true;render();
 const level=window.ReMindStudyUtils.getReviewLevel(rating);
 const result=await scheduleSmart(card,rating);
 logAnswer(card,rating,rating!=='again',level.points);
 notify(level.label+' · '+level.points+'/3 điểm · '+result.engine);
 session.pendingReview=false;
 nextQuestion();
}
function normalizeAnswer(s){
 return String(s||'').normalize('NFC').toLocaleLowerCase('vi')
  .replace(/[−–—]/g,'-').replace(/đ/g,'d')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/,/g,'.').replace(/\s+/g,'')
  .replace(/[^a-z0-9+\-./=*]/g,'');
}

function startAgain(){const ids=session.cards,deckIds=session.deckIds||[],mode=session.mode,goalMinutes=Number(session.goalMinutes||0),pomodoroMode=session.pomodoroMode||'off';const startedAt=now();session={cards:ids.slice(),deckIds:deckIds.slice(),mixDecks:deckIds.length>1,index:0,mode,correct:0,wrong:0,done:0,points:0,maxPoints:0,questionStartedAt:startedAt,startedAt,goalMinutes,deadline:goalMinutes?startedAt+goalMinutes*60000:0,pomodoroMode,pomodoroPhase:'work',pomodoroRound:0,phaseDeadline:pomodoroMode!=='off'?startedAt+pomodoroSettings(pomodoroMode).work*60000:0};activeQuiz=null;quizState=null;showAnswer=false;startSessionCountdown();render()}

/* ---------- CRUD, AI creation and persistence ---------- */
function addCard(q,a,deckId,tags,image=null,answerImage=null){
 if(!q.trim()||!a.trim()||!deckId)return;
 data.cards.unshift({id:uid(),deckId,question:q.trim(),answer:a.trim(),tags,image,answerImage,createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});
 save();
}
function deleteCard(id){if(confirm('Xóa flashcard này?')){selectedCardIds.delete(id);data.cards=data.cards.filter(c=>c.id!==id);save();render()}}
function exportSharedDeck(deckId){
 const deck=data.decks.find(item=>item.id===deckId);
 if(!deck){notify('Hãy chọn một bộ thẻ để xuất.');return}
 const cards=data.cards.filter(card=>card.deckId===deckId).map(card=>({
  question:card.question,answer:card.answer,tags:Array.isArray(card.tags)?card.tags:[],
  chapter:card.chapter||'',difficulty:card.difficulty||'medium',preferredMode:card.preferredMode||'flashcard',
  choices:Array.isArray(card.choices)?card.choices.slice(0,5):[],
  clozeText:String(card.clozeText||'').slice(0,1200),
  tfStatement:String(card.tfStatement||'').slice(0,1200),
  tfAnswer:['Đúng','Sai'].includes(card.tfAnswer)?card.tfAnswer:'',
  statements:Array.isArray(card.statements)?card.statements.slice(0,4):[],
  statementTruth:Array.isArray(card.statementTruth)?card.statementTruth.slice(0,4):[],
  tfTarget:card.tfTarget==='incorrect'?'incorrect':'correct',
  image:card.image||null,answerImage:card.answerImage||null,
  occlusion:card.occlusion?{
   imageData:card.occlusion.imageData||data.occlusionAssets?.[card.occlusion.assetId]||null,
   masks:card.occlusion.masks,maskIndex:card.occlusion.maskIndex
  }:null
 }));
 const pack={schemaVersion:1,type:'remind-deck',license:'UNSPECIFIED',deck:{name:deck.name,subject:deck.subject,icon:deck.icon,description:deck.description},cards};
 const blob=new Blob([JSON.stringify(pack,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=deck.name.replace(/[^a-z0-9-_]+/gi,'-')+'.remind.json';
 link.click();URL.revokeObjectURL(url);
 notify('Đã xuất '+cards.length+' thẻ. Hãy chia sẻ file này nếu bạn có quyền phân phối nội dung.');
}
function importSharedDeckPayload(payload){
 if(!payload||payload.schemaVersion!==1||payload.type!=='remind-deck'||!payload.deck||!Array.isArray(payload.cards))throw new Error('File chia sẻ không đúng định dạng ReMind.');
 if(payload.cards.length>2000)throw new Error('Mỗi file chia sẻ tối đa 2.000 thẻ.');
 const sourceDeck=payload.deck;
 const deckId=uid();
 const subject=SUBJECTS.some(item=>item.name===sourceDeck.subject)?sourceDeck.subject:'Khác';
 const deck={
  id:deckId,name:String(sourceDeck.name||'Bộ thẻ chia sẻ').slice(0,80),
  subject,icon:String(sourceDeck.icon||subjectInfo(subject).icon).slice(0,8),
  color:subjectInfo(subject).ink,description:String(sourceDeck.description||'').slice(0,160),
  settings:{dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false},createdAt:now()
 };
 data.decks.push(deck);
 let imported=0;
 for(const item of payload.cards){
  const question=String(item?.question||'').trim().slice(0,1200),answer=String(item?.answer||'').trim().slice(0,4000);
  const preferredMode=['flashcard','mcq','cloze','tf','tf_multi'].includes(item.preferredMode)?item.preferredMode:'flashcard';
  if(question.length<2||(!['tf','tf_multi'].includes(preferredMode)&&!answer))continue;
  let occlusion=null;
  if(safeDeckImage(item.occlusion?.imageData)&&Array.isArray(item.occlusion.masks)){
   const assetId='occlusion-'+uid();data.occlusionAssets[assetId]=String(item.occlusion.imageData);
   occlusion={assetId,masks:item.occlusion.masks.slice(0,100).map(mask=>({
    x:Math.max(0,Math.min(1,Number(mask.x)||0)),y:Math.max(0,Math.min(1,Number(mask.y)||0)),
    w:Math.max(0,Math.min(1,Number(mask.w)||0)),h:Math.max(0,Math.min(1,Number(mask.h)||0))
   })),maskIndex:Math.max(0,Number(item.occlusion.maskIndex)||0)};
  }
  data.cards.push({
   id:uid(),deckId,question,answer,tags:(Array.isArray(item.tags)?item.tags:[]).map(tag=>String(tag).slice(0,60)).slice(0,12),
   chapter:String(item.chapter||'').slice(0,100),difficulty:['easy','medium','hard'].includes(item.difficulty)?item.difficulty:'medium',
   preferredMode,
   choices:Array.isArray(item.choices)?item.choices.slice(0,5).map(value=>String(value).slice(0,500)) : [],
   clozeText:String(item.clozeText||'').slice(0,1200),
   tfStatement:String(item.tfStatement||'').slice(0,1200),
   tfAnswer:['Đúng','Sai'].includes(item.tfAnswer)?item.tfAnswer:'',
   statements:Array.isArray(item.statements)?item.statements.slice(0,4).map(value=>String(value).slice(0,1000)):[],
   statementTruth:Array.isArray(item.statementTruth)?item.statementTruth.slice(0,4).map(value=>value===true?true:value===false?false:null):[],
   tfTarget:item.tfTarget==='incorrect'?'incorrect':'correct',
   image:safeDeckImage(item.image)||null,answerImage:safeDeckImage(item.answerImage)||null,
   occlusion,createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0
  });
  imported++;
 }
 if(!imported){data.decks=data.decks.filter(item=>item.id!==deckId);throw new Error('File chia sẻ không có thẻ hợp lệ.')}
 save();return {deckId,deckName:deck.name,count:imported};
}
function importSharedDeckFile(file){
 if(!file)return;
 if(file.size>20*1024*1024){notify('File chia sẻ vượt quá 20 MB.');return}
 const reader=new FileReader();
 reader.onerror=()=>notify('Không đọc được file chia sẻ.');
 reader.onload=()=>{
  try{
   const result=importSharedDeckPayload(JSON.parse(reader.result));
   selectedDeck=result.deckId;render();
   notify('Đã nhập '+result.count+' thẻ từ '+result.deckName+'.');
  }catch(error){notify(error.message||'File chia sẻ không hợp lệ.')}
 };
 reader.readAsText(file,'UTF-8');
}
async function openCommunityModal(){
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='community-modal';
 modal.innerHTML='<div class="modal-card large community-modal"><div class="modal-head"><div><div class="eyebrow">REMIND COMMUNITY</div><h2>Kho bộ thẻ công khai</h2><p class="sub">Bộ thẻ được đóng góp và rà soát. Có thể tải về để học offline.</p></div><button class="icon-btn" id="community-close">×</button></div>'+
 '<div class="community-toolbar"><label>Xuất bộ thẻ của bạn<select class="field" id="community-share-deck">'+data.decks.map(deck=>'<option value="'+esc(deck.id)+'">'+esc(deck.name)+'</option>').join('')+'</select></label><div class="community-actions"><button class="secondary-btn" id="community-export">Xuất file chia sẻ</button><button class="secondary-btn" id="community-import-file">Nhập .remind.json</button></div></div>'+
 '<div id="community-content"><div class="empty">Đang tải kho bộ thẻ...</div></div>'+
 '<p class="notice">Nội dung kho cộng đồng được lưu công khai trên GitHub, có bản dự phòng kèm ứng dụng để dùng offline. Hãy kiểm tra đáp án trước khi ôn thi.</p></div>';
 document.body.appendChild(modal);
 const $m=selector=>modal.querySelector(selector);
 const close=()=>modal.remove();
 $m('#community-close').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close()});
 $m('#community-export').onclick=()=>exportSharedDeck($m('#community-share-deck').value);
 $m('#community-import-file').onclick=()=>$('#community-file').click();
 let catalog;
 try{catalog=await window.remindAPI.getCommunityCatalog()}catch(error){
  $m('#community-content').innerHTML='<div class="empty">Không tải được kho cộng đồng: '+esc(error.message)+'</div>';return;
 }
 const packs=Array.isArray(catalog.decks)?catalog.decks:[];
 $m('#community-content').innerHTML=packs.length?'<div class="community-pack-grid">'+packs.map(pack=>'<article class="community-pack"><div class="community-pack-icon">'+esc(pack.icon||'📚')+'</div><span class="subject-mini">'+esc(pack.subject)+'</span><h3>'+esc(pack.name)+'</h3><p>'+esc(pack.description||'')+'</p><div class="community-pack-meta"><span>'+pack.cards.length+' thẻ</span><span>'+esc(pack.author||'Cộng đồng')+'</span></div><button class="primary-btn" data-community-install="'+esc(pack.id)+'">＋ Thêm vào ReMind</button></article>').join('')+'</div>':'<div class="empty">Kho cộng đồng hiện chưa có bộ thẻ.</div>';
 modal.querySelectorAll('[data-community-install]').forEach(button=>button.onclick=()=>{
  const pack=packs.find(item=>item.id===button.dataset.communityInstall);if(!pack)return;
  const deckId=uid(),subject=SUBJECTS.some(item=>item.name===pack.subject)?pack.subject:'Khác';
  data.decks.push({id:deckId,name:pack.name,subject,icon:pack.icon||subjectInfo(subject).icon,color:subjectInfo(subject).ink,description:pack.description||'',createdAt:now(),settings:{dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false}});
  pack.cards.forEach(card=>data.cards.push({
   id:uid(),deckId,question:card.question,answer:card.answer,tags:card.tags||[],
   chapter:card.chapter||'',difficulty:card.difficulty||'medium',preferredMode:card.preferredMode||'flashcard',
   choices:Array.isArray(card.choices)?card.choices.slice(0,5):[],clozeText:card.clozeText||'',
   tfStatement:card.tfStatement||'',tfAnswer:card.tfAnswer||'',
   statements:Array.isArray(card.statements)?card.statements.slice(0,4):[],
   statementTruth:Array.isArray(card.statementTruth)?card.statementTruth.slice(0,4):[],
   tfTarget:card.tfTarget||'correct',
   createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0
  }));
  save();close();render();notify('Đã thêm bộ thẻ '+pack.name+'.');
 });
}

function flattenAnkiField(value){
 return String(value??'').replace(/\r\n?/g,' ').replace(/\n/g,' <br> ').replace(/\t/g,' ').trim();
}
function exportAnkiTsv(){
 const list=data.cards.filter(card=>selectedDeck==='all'||card.deckId===selectedDeck);
 if(!list.length){notify('Không có thẻ để xuất.');return}
 const lines=['#separator:Tab','#html:true','#columns:Front\tBack\tTags'];
 for(const card of list){
  const front=flattenAnkiField(card.question),back=flattenAnkiField(card.answer);
  const tags=Array.isArray(card.tags)?card.tags.map(tag=>flattenAnkiField(tag).replace(/\s+/g,'_')).filter(Boolean).join(' '):'';
  lines.push([front,back,tags].join('\t'));
 }
 const blob=new Blob(['\uFEFF'+lines.join('\n')],{type:'text/tab-separated-values;charset=utf-8'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='ReMind-Anki-'+new Date().toISOString().slice(0,10)+'.txt';
 link.click();URL.revokeObjectURL(url);
 notify('Đã xuất '+list.length+' thẻ theo định dạng Anki TSV.');
}
function parseAnkiTsv(text){
 const source=String(text||'').replace(/^\uFEFF/,'');
 let delimiter='\t';
 const separator=source.match(/^#separator:(.+)$/im);
 if(separator){
  const name=separator[1].trim().toLowerCase();
  delimiter=name==='tab'?'\t':name==='comma'?',':name==='semicolon'?';':name==='pipe'?'|':'\t';
 }
 const rows=[];
 for(const raw of source.split(/\r?\n/)){
  if(!raw.trim()||raw.trim().startsWith('#'))continue;
  const cells=raw.split(delimiter);
  if(cells.length<2)continue;
  const first=String(cells[0]||'').trim().toLowerCase(),second=String(cells[1]||'').trim().toLowerCase();
  if(['front','câu hỏi','cau hoi','question'].includes(first)&&['back','đáp án','dap an','answer'].includes(second))continue;
  const clean=value=>String(value||'').replace(/<br\s*\/?>/gi,'\n').trim();
  const question=clean(cells[0]),answer=clean(cells[1]);
  if(question.length<2||!answer)continue;
  const tags=String(cells[2]||'').split(/\s+/).filter(Boolean).slice(0,12);
  rows.push({question,answer,tags});
  if(rows.length>=2000)break;
 }
 return rows;
}
function importAnkiTsv(file){
 if(!file)return;
 if(file.size>10*1024*1024){notify('File Anki lớn hơn 10 MB. Hãy chia nhỏ bộ thẻ để nhập.');return}
 const reader=new FileReader();
 reader.onerror=()=>notify('Không đọc được file Anki.');
 reader.onload=()=>{
  try{
   const rows=parseAnkiTsv(reader.result);
   if(!rows.length){notify('Không tìm thấy hai trường Front/Back hoặc Câu hỏi/Đáp án.');return}
   let deckId=selectedDeck!=='all'&&data.decks.some(deck=>deck.id===selectedDeck)?selectedDeck:data.decks[0]?.id;
   if(!deckId){notify('Hãy tạo bộ thẻ trước khi nhập Anki.');return}
   rows.forEach(item=>addCard(item.question,item.answer,deckId,item.tags));
   render();notify('Đã nhập '+rows.length+' thẻ Anki vào '+deckName(deckId)+'.');
  }catch(error){notify('File Anki không hợp lệ: '+error.message)}
 };
 reader.readAsText(file,'UTF-8');
}

function exportData(){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='ReMind-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);
}
function importData(file){
 if(!file)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.cards)||!Array.isArray(d.decks))throw Error();data=Object.assign({},seed,d);data.studyPrefs=Object.assign({},seed.studyPrefs,d.studyPrefs||{});if(typeof data.studyPrefs.selectionConfigured!=='boolean')data.studyPrefs.selectionConfigured=Array.isArray(d.studyPrefs?.selectedDeckIds)&&d.studyPrefs.selectedDeckIds.length>0;save();render();notify('Đã nhập bản sao lưu.')}catch{notify('Tệp sao lưu không hợp lệ.')}};r.readAsText(file);
}
async function makeAI(){
 const text=$('#ai-text').value.trim(),mode=$('#generator-mode').value,subject=$('#ai-subject').value,count=Number($('#ai-count').value);
 const generationOptions={chapterMode:$('#ai-chapter-mode').value,chapterName:$('#ai-chapter-name').value.trim(),difficulty:$('#ai-difficulty').value,cardType:$('#ai-card-type').value};
 const err=$('#ai-error'),btn=$('#generate-ai');err.classList.add('hidden');
 if(text.length<30){err.textContent='Hãy nhập nội dung hoặc chọn tài liệu có ít nhất 30 ký tự.';err.classList.remove('hidden');return}
 btn.disabled=true;btn.textContent=mode==='offline'?'Đang phân tích tài liệu offline...':'AI local đang phân tích...';
 try{
  let result;
  if(mode==='offline'){
   result=await window.remindAPI.generateOffline({text,subject,count,...generationOptions});
   if(!result.cards?.length)throw new Error('Chưa trích được ý phù hợp. Hãy thử file có chữ rõ, tiêu đề, bảng hoặc gạch đầu dòng.');
  }else{
   const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b';
   const status=await window.remindAPI.checkOllama();
   const found=(status.models||[]).some(m=>m.name===model||m.name.startsWith(model+':'));
   if(!found)throw new Error('Chưa tìm thấy model '+model+'. Hãy tải model trước.');
   result=await window.remindAPI.generateWithOllama({text,subject,count,model,...generationOptions});
   if(!result.cards?.length)throw new Error('Model không tạo được thẻ. Hãy thử giảm số lượng hoặc đổi model lớn hơn.');
  }
  draft=result.cards||[];showDraft();notify('Đã tạo '+draft.length+' flashcard. Hãy kiểm tra nguồn trước khi lưu.');
 }catch(e){err.textContent=e.message||'Không thể tạo flashcard.';err.classList.remove('hidden')}
 finally{btn.disabled=false;btn.textContent='✦ Tạo flashcards'}
}
function showDraft(){
 const root=$('#ai-results');
 const modeNames={flashcard:'Flashcard',mcq:'Trắc nghiệm',cloze:'Điền khuyết',tf:'Đúng / Sai',tf_multi:'Đúng / Sai nhiều ý'};
 const previewCard=(c,i)=>{
  let extra='';
  if(c.preferredMode==='tf'){
   extra='<label>Mệnh đề<input class="field" data-tf-statement="'+i+'" value="'+esc(c.tfStatement||'')+'"></label><div class="draft-key-box"><b>Đánh dấu đáp án cho nhận định</b><label>Nhận định này là<select class="field" data-tf-key="'+i+'"><option value="">Chưa chọn</option><option value="Đúng" '+(c.tfAnswer==='Đúng'?'selected':'')+'>Đúng</option><option value="Sai" '+(c.tfAnswer==='Sai'?'selected':'')+'>Sai</option></select></label></div>';
  }else if(c.preferredMode==='tf_multi'){
   extra='<div class="draft-key-box"><b>Đánh dấu từng nhận định</b>'+c.statements.map((statement,j)=>'<div class="draft-statement"><span>'+String.fromCharCode(65+j)+'. '+esc(statement)+'</span><select class="field" data-tf-truth="'+i+'" data-statement-index="'+j+'"><option value="">Chưa đánh dấu</option><option value="true" '+(c.statementTruth?.[j]===true?'selected':'')+'>Đúng</option><option value="false" '+(c.statementTruth?.[j]===false?'selected':'')+'>Sai</option></select></div>').join('')+'<small>Đề sẽ yêu cầu: '+(c.tfTarget==='incorrect'?'chọn tất cả ý sai':'chọn tất cả ý đúng')+'.</small></div>';
  }else if(c.preferredMode==='mcq'){
   extra='<div class="draft-options-box"><b>4 lựa chọn (đã nhận)</b>'+c.choices.map((choice,j)=>'<div class="draft-option"><span>'+String.fromCharCode(65+j)+'</span>'+esc(choice)+'</div>').join('')+'<small>Thứ tự lựa chọn sẽ được xáo trộn ngẫu nhiên mỗi lần làm.</small></div>';
  }else if(c.preferredMode==='cloze'){
   extra='<label>Câu sau khi ẩn đáp án<input class="field" data-cloze="'+i+'" value="'+esc(c.clozeText||'')+'"></label><label>Phần được ẩn<textarea class="field" rows="2" data-a="'+i+'">'+esc(c.answer||'')+'</textarea></label>';
  }else{
   extra='<label>Đáp án<textarea class="field" rows="2" data-a="'+i+'">'+esc(c.answer||'')+'</textarea></label>';
  }
  return '<article class="draft-card"><div class="draft-card-top"><span class="draft-index">'+String(i+1).padStart(2,'0')+'</span><span class="draft-type">'+esc(modeNames[c.preferredMode]||'Flashcard')+'</span></div>'+
   '<label>Câu hỏi / yêu cầu<input class="field" data-q="'+i+'" value="'+esc(c.question||'')+'"></label>'+extra+
   '<div class="draft-meta"><span>Chương: '+esc(c.chapter||'Chưa phân chương')+'</span><span>Độ khó: '+esc(({easy:'Dễ',medium:'Trung bình',hard:'Khó'})[c.difficulty]||'Trung bình')+'</span></div>'+
   (c.source?'<p class="notice"><b>Nguồn:</b> '+esc(c.source)+'</p>':'')+'</article>';
 };
 root.innerHTML=draft.length?'<div class="panel form-panel draft-review-panel"><div class="panel-title"><div><h3>Duyệt thẻ trước khi lưu</h3><p class="sub">'+draft.length+' thẻ · Hãy đánh dấu đầy đủ đáp án Đúng/Sai còn trống.</p></div><button class="primary-btn" id="save-ai">✓ Lưu tất cả</button></div><div class="draft-card-grid">'+draft.map(previewCard).join('')+'</div></div>':'';
 const b=$('#save-ai');
 if(b)b.onclick=()=>{
  const deckId=$('#ai-target-deck')?.value||data.decks[0]?.id;
  if(!deckId){notify('Hãy chọn bộ thẻ trước khi lưu.');return}
  const incomplete=[];
  draft=draft.map((c,i)=>{
   const question=$('[data-q="'+i+'"]')?.value.trim()||'';
   let answer=c.answer||'';
   const answerField=$('[data-a="'+i+'"]');if(answerField)answer=answerField.value.trim();
   const next={...c,question,answer};
   if(c.preferredMode==='tf'){
    next.tfStatement=$('[data-tf-statement="'+i+'"]')?.value.trim()||'';
    next.tfAnswer=$('[data-tf-key="'+i+'"]')?.value||'';
    if(!next.tfStatement)incomplete.push('Thẻ '+(i+1)+': thiếu mệnh đề.');
    if(!next.tfAnswer)incomplete.push('Thẻ '+(i+1)+': chưa đánh dấu Đúng/Sai.');
   }
   if(c.preferredMode==='tf_multi'){
    next.statementTruth=c.statements.map((_,j)=>{
     const value=$('[data-tf-truth="'+i+'"][data-statement-index="'+j+'"]')?.value;
     return value===''||value==null?null:value==='true';
    });
    if(next.statementTruth.some(value=>value===null))incomplete.push('Thẻ '+(i+1)+': hãy đánh dấu đủ 4 nhận định.');
   }
   if(c.preferredMode==='cloze'){
    next.clozeText=$('[data-cloze="'+i+'"]')?.value.trim()||'';
    const hiddenWords=next.answer.split(/\s+/).filter(Boolean);
    if(hiddenWords.length<1||hiddenWords.length>3)incomplete.push('Thẻ '+(i+1)+': phần điền khuyết phải có từ 1 đến 3 từ.');
    if(!/(?:_{3,}|\{\{blank\}\})/i.test(next.clozeText))incomplete.push('Thẻ '+(i+1)+': câu điền khuyết đang thiếu dấu chỗ trống.');
   }
   if(!next.question)incomplete.push('Thẻ '+(i+1)+': thiếu câu hỏi.');
   if(c.preferredMode==='flashcard'&&!next.answer)incomplete.push('Thẻ '+(i+1)+': thiếu đáp án.');
   return next;
  });
  if(incomplete.length){notify(incomplete[0]);return}
  draft.forEach(c=>{
   const saved={...c,id:uid(),deckId,question:c.question,answer:c.answer||'',tags:Array.isArray(c.tags)?c.tags:[],chapter:c.chapter||'',difficulty:c.difficulty||'medium',preferredMode:c.preferredMode||'flashcard',createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0};
   delete saved.source;
   data.cards.unshift(saved);
  });
  save();notify('Đã lưu '+draft.length+' thẻ.');draft=[];go('cards');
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
function render(){
 updateHeader();
 const map={overview,cards:cardsPage,study:renderStudy,ai:aiPage,stats:statsPage,settings:settingsPage};
 $('#content').innerHTML=(map[page]||overview)();
 bindPage();
}
function bindPage(){
 const on=(id,event,fn)=>{const el=document.getElementById(id);if(el)el.addEventListener(event,fn)};
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 document.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>{activeSubject=b.dataset.subject===activeSubject?'Tất cả':b.dataset.subject;render()});
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{data.studyPrefs.mode=b.dataset.mode;save();render()});
 document.querySelectorAll('[data-edit-deck]').forEach(b=>b.onclick=e=>{e.stopPropagation();openDeckModal(b.dataset.editDeck)});
 document.querySelectorAll('[data-use-deck]').forEach(b=>b.onclick=()=>{data.studyPrefs.selectedDeckIds=[b.dataset.useDeck];data.studyPrefs.selectionConfigured=true;save();startSession(b.dataset.useDeck)});
 document.querySelectorAll('[data-action="add-deck"]').forEach(b=>b.onclick=()=>openDeckModal(null));

 if(page==='overview'){
  on('select-all-decks','click',()=>{data.studyPrefs.selectedDeckIds=data.decks.map(d=>d.id);data.studyPrefs.selectionConfigured=true;save();render()});
  on('clear-selected-decks','click',()=>{data.studyPrefs.selectedDeckIds=[];data.studyPrefs.selectionConfigured=true;save();render()});
  document.querySelectorAll('[data-session-deck]').forEach(box=>box.onchange=()=>{
   const checked=[...document.querySelectorAll('[data-session-deck]:checked')].map(x=>x.dataset.sessionDeck);
   data.studyPrefs.selectedDeckIds=checked;data.studyPrefs.selectionConfigured=true;save();
   const summary=$('#selected-deck-summary');if(summary){const total=data.cards.filter(card=>checked.includes(card.deckId)).length;summary.textContent=checked.length+' bộ đã chọn · '+total+' thẻ · '+(checked.length>1?'Sẽ trộn chung trong một phiên':'Có thể chọn thêm bộ khác')}
  });
  on('pref-mode','change',e=>{data.studyPrefs.mode=e.target.value;save();render()});
  on('pref-count','change',e=>{data.studyPrefs.questionCount=Number(e.target.value);save()});
  on('pref-order','change',e=>{data.studyPrefs.order=e.target.value;save()});
  on('pref-due','change',e=>{data.studyPrefs.dueOnly=e.target.checked;save()});
  on('pref-goal-count','change',e=>{data.studyPrefs.goalCount=Number(e.target.value);save()});
  on('pref-goal-minutes','change',e=>{data.studyPrefs.goalMinutes=Number(e.target.value);save()});
  on('pref-pomodoro','change',e=>{data.studyPrefs.pomodoroMode=e.target.value;save()});
  on('pref-weak-only','change',e=>{data.studyPrefs.weakOnly=e.target.checked;save()});
  on('start-session','click',()=>startSession());
  on('merge-selected','click',()=>{page='overview';$('#content').scrollIntoView({behavior:'smooth'});notify('Đánh dấu các bộ thẻ muốn trộn trong danh sách bên dưới rồi bắt đầu ôn tập.')});
 }
 if(page==='cards'){
  on('new-card','click',()=>openCardModal(null));on('new-occlusion','click',openOcclusionModal);on('new-deck','click',()=>openDeckModal(null));
  on('community-browser','click',openCommunityModal);on('community-file','change',event=>importSharedDeckFile(event.target.files[0]));
  on('anki-export','click',exportAnkiTsv);on('anki-import','click',()=>$('#anki-file').click());on('anki-file','change',event=>importAnkiTsv(event.target.files[0]));
  on('card-filter','change',e=>{selectedDeck=e.target.value;render()});
  on('delete-selected-cards','click',deleteSelectedCards);
  on('select-visible-cards','change',e=>{
   document.querySelectorAll('[data-card-select]').forEach(input=>{input.checked=e.target.checked;if(e.target.checked)selectedCardIds.add(input.dataset.cardSelect);else selectedCardIds.delete(input.dataset.cardSelect)});
   updateCardBulkUI();
  });
  on('card-search','input',e=>{
   search=e.target.value;const pos=e.target.selectionStart;
   const list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&((c.question+' '+c.answer+' '+(c.tags||[]).join(' ')).toLowerCase().includes(search.toLowerCase())));
   const holder=$('.card-list-v2');if(holder)holder.innerHTML=cardListMarkup(list);
   updateCardBulkUI();e.target.focus();e.target.setSelectionRange(pos,pos);
  });
  const holder=$('.card-list-v2');
  if(holder){
   holder.addEventListener('change',e=>{
    const input=e.target.closest('[data-card-select]');if(!input)return;
    if(input.checked)selectedCardIds.add(input.dataset.cardSelect);else selectedCardIds.delete(input.dataset.cardSelect);
    updateCardBulkUI();
   });
   holder.addEventListener('click',e=>{
    const edit=e.target.closest('[data-edit-card]'),remove=e.target.closest('[data-delete-card]'),study=e.target.closest('[data-study-card]');
    if(edit)openCardModal(edit.dataset.editCard);
    else if(remove)deleteCard(remove.dataset.deleteCard);
    else if(study){
     const c=data.cards.find(item=>item.id===study.dataset.studyCard);
     if(c){data.studyPrefs.selectedDeckIds=[c.deckId];c.dueAt=now();save();startSession(c.deckId)}
    }
   });
  }
  updateCardBulkUI();
 }
 if(page==='study'){
  on('flip-card','click',()=>{showAnswer=!showAnswer;render()});
  on('end-session','click',()=>{if(!session.pendingReview&&!quizState?.pendingAssessment){session.index=session.cards.length;render()}});
  on('skip-question','click',()=>{if(session&&!session.pendingReview&&!quizState?.pendingAssessment){session.done++;session.maxPoints=(Number(session.maxPoints)||0)+3;nextQuestion()}});
  on('next-question','click',()=>{if(quizState?.assessed)nextQuestion()});
  document.querySelectorAll('[data-quiz-review]').forEach(b=>b.onclick=()=>recordQuizAssessment(b.dataset.quizReview));
  on('repeat-session','click',startAgain);
  on('shuffle-remaining','click',()=>{const rest=shuffle(session.cards.slice(session.index+1));session.cards=[...session.cards.slice(0,session.index+1),...rest];notify('Đã trộn các câu còn lại.')});
  document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>recordFlashcardReview(b.dataset.review));
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>chooseQuizAnswer(qChoiceValue(b.dataset.choice)));
  document.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>chooseQuizAnswer(b.dataset.tf));
  on('check-tf-multi','click',submitMultiTfAnswer);
  on('check-cloze','click',()=>chooseQuizAnswer($('#cloze-answer').value));
  on('cloze-answer','keydown',e=>{if(e.key==='Enter')chooseQuizAnswer(e.target.value)});
 }
 if(page==='ai'){
  on('quick-line-mode','change',e=>{
   const guides={
    legacy:'Mỗi dòng: -Câu hỏi -Câu trả lời -Tên chương',
    tf_single:'Mỗi dòng: -Một nhận định cần chọn Đúng hoặc Sai',
    tf_multi_correct:'Mỗi dòng: -Ý 1 -Ý 2 -Ý 3 -Ý 4. Đánh dấu Đúng/Sai từng ý khi xem trước.',
    tf_multi_incorrect:'Mỗi dòng: -Ý 1 -Ý 2 -Ý 3 -Ý 4. Chọn các ý sai.',
    cloze:'Mỗi dòng là câu hoàn chỉnh có một đoạn -được ẩn-. Đoạn ẩn tối đa 3 từ.',
    mcq:'Mỗi dòng: -Câu hỏi -Đáp án đúng -Đáp án sai 2 -Đáp án sai 3 -Đáp án sai 4.'
   };
   $('#quick-mode-guide').textContent=guides[e.target.value]||guides.legacy;
   const placeholders={
    legacy:'-Câu hỏi -Câu trả lời -Chương',
    tf_single:'-Nhận định cần đánh giá đúng hay sai',
    tf_multi_correct:'-Nhận định 1 -Nhận định 2 -Nhận định 3 -Nhận định 4',
    tf_multi_incorrect:'-Nhận định 1 -Nhận định 2 -Nhận định 3 -Nhận định 4',
    cloze:'Trong pin điện hóa, electron đi từ -anode- đến cathode.',
    mcq:'-Khí nào thoát ra khi Na phản ứng với nước? -H2 -O2 -Cl2 -N2'
   };
   $('#quick-line-text').placeholder=placeholders[e.target.value]||placeholders.legacy;
  });
  on('parse-quick-lines','click',parseQuickLines);
  on('manual-add-card','click',()=>openCardModal(null));
  on('choose-file','click',async()=>{
   try{
    const f=await window.remindAPI.selectDocument();
    if(f){
     $('#ai-text').value=f.text||'';
     $('#file-name').textContent=f.name+(f.excelImported?' · '+f.cards.length+' cặp Hỏi – Đáp từ Excel':(f.ocrUsed?' · Đã OCR':'')+(f.ocrPages?' · OCR '+f.ocrPages+' trang':'')+(f.truncated?' · Đã giới hạn nội dung':''));
     if(f.excelImported&&Array.isArray(f.cards)){
      $('#generator-mode').value='offline';
      $('#ollama-box').classList.add('hidden');
      $('#offline-info').classList.remove('hidden');
      draft=f.cards;
      showDraft();
      notify('Đã đọc '+draft.length+' cặp Hỏi – Đáp từ hai cột đầu Excel. Hãy kiểm tra rồi lưu vào bộ thẻ.');
     }else{
      notify(f.ocrUsed?'Đã đọc tài liệu bằng OCR.':'Đã đọc tài liệu.');
     }
    }
   }catch(e){$('#ai-error').textContent=e.message;$('#ai-error').classList.remove('hidden')}
  });
  on('generator-mode','change',e=>{const local=e.target.value==='ollama';$('#ollama-box').classList.toggle('hidden',!local);$('#offline-info').classList.toggle('hidden',local);if(local)checkOllamaUI()});
  on('check-ollama','click',checkOllamaUI);on('download-ollama','click',downloadOllamaUI);on('generate-ai','click',makeAI);
  if(window.remindAPI.onOllamaProgress)window.remindAPI.onOllamaProgress(updateOllamaProgress);
  if(window.remindAPI.onOcrProgress)window.remindAPI.onOcrProgress(updateOcrProgress);
 }
 if(page==='settings'){
  on('toggle-theme','click',()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()});
  on('daily-goal','change',e=>{data.dailyGoal=Number(e.target.value);save()});
  on('export','click',exportData);on('import-btn','click',()=>$('#import-file').click());on('import-file','change',e=>importData(e.target.files[0]));
 }
}
function qChoiceValue(index){
 const c=getCurrentCard(),q=activeQuiz||makeQuiz(c,'mcq');activeQuiz=q;return q.choices[Number(index)];
}
function startOcrNoop(){}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
$('#theme-toggle').onclick=()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()};
$('#quick-ai').onclick=()=>go('ai');
$('#mobile-menu').onclick=()=>$('#sidebar').classList.toggle('open');
render();
})()function parseQuickLines(){
 const input=$('#quick-line-text')?.value||'';
 const selectedMode=$('#quick-line-mode')?.value||'legacy';
 const mode=selectedMode.startsWith('tf_multi')?'tf_multi':selectedMode;
 const target=selectedMode==='tf_multi_incorrect'?'incorrect':'correct';
 const parsed=window.ReMindManualInput.parseLineCards(input,mode,{target});
 const status=$('#quick-line-status');
 if(!parsed.cards.length){
  status.innerHTML='<div class="notice error">Không có dòng hợp lệ. Hãy kiểm tra cú pháp của kiểu nhập đã chọn.</div>'+
   (parsed.ignoredLines.length?'<ul class="quick-line-errors">'+parsed.ignoredLines.map(item=>'<li>Dòng '+item.line+': '+esc(item.reason)+'</li>').join('')+'</ul>':'');
  return;
 }
 const deckId=$('#quick-line-deck')?.value||data.decks[0]?.id;
 if(!deckId){notify('Hãy tạo một bộ thẻ trước khi nhập.');return}
 $('#ai-target-deck').value=deckId;
 draft=parsed.cards.map(card=>({...card,source:'Nhập nhanh theo từng dòng'}));
 showDraft();
 status.innerHTML='<div class="quick-line-result"><b>Đã nhận '+draft.length+' thẻ.</b> '+(parsed.ignoredLines.length?'Bỏ qua '+parsed.ignoredLines.length+' dòng không hợp lệ.':'Không có dòng lỗi.')+'</div>'+
 (parsed.ignoredLines.length?'<ul class="quick-line-errors">'+parsed.ignoredLines.map(item=>'<li>Dòng '+item.line+': '+esc(item.reason)+'</li>').join('')+'</ul>':'');
 $('#ai-results').scrollIntoView({behavior:'smooth',block:'start'});
 notify('Đã phân tích '+draft.length+' thẻ. Hoàn tất bước đánh dấu Đúng/Sai rồi mới lưu.');
}
function aiPage(){
 return pageHead('Tạo flashcards tự động','Tạo thẻ từ file, văn bản hoặc ảnh. Không cần ChatGPT API.','<span class="pill">Offline · Free</span>')+
 quickEntryPanel()+
 '<div class="ai-layout"><div class="panel ai-panel-v2"><div class="ai-banner"><span>✦</span><div><b>ReMind Auto Flashcards</b><small>Đọc tài liệu, trích ý chính và gợi ý câu hỏi – đáp án.</small></div></div>'+
 '<div class="form-grid"><label>Môn học<select id="ai-subject">'+SUBJECTS.map(s=>'<option>'+esc(s.name)+'</option>').join('')+'</select></label><label>Lưu vào bộ thẻ<select id="ai-target-deck">'+data.decks.map(d=>'<option value="'+d.id+'">'+esc(d.name)+'</option>').join('')+'</select></label></div>'+
 '<div class="form-grid"><label>Số lượng thẻ<select id="ai-count">'+[5,10,15,20,30,40,50].map(n=>'<option '+(n===10?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Phương pháp tạo<select id="generator-mode"><option value="offline">Tự động offline – miễn phí</option><option value="ollama">AI mã nguồn mở – Ollama local</option></select></label></div>'+
 '<div class="form-grid"><label>Chia theo chương<select id="ai-chapter-mode"><option value="auto">Tự nhận diện đề mục</option><option value="all">Toàn tài liệu</option><option value="manual">Chương tự nhập</option></select></label><label>Tên chương<input class="field" id="ai-chapter-name" placeholder="Ví dụ: Chương 3 – Dòng điện xoay chiều"></label></div>'+
 '<div class="form-grid"><label>Độ khó<select id="ai-difficulty"><option value="auto">Tự nhận diện</option><option value="easy">Dễ</option><option value="medium">Trung bình</option><option value="hard">Khó</option></select></label><label>Loại câu hỏi<select id="ai-card-type"><option value="auto">Tự nhận diện theo nội dung</option><option value="flashcard">Flashcard</option><option value="mcq">Trắc nghiệm</option><option value="cloze">Điền khuyết</option><option value="tf">Đúng / Sai</option></select></label></div>'+
 '<div class="mode-info" id="offline-info"><b>✦ Bộ máy offline thông minh</b><p>Tự nhận diện định nghĩa, tính chất, công thức, phản ứng, bảng và gạch đầu dòng. Nếu PDF là bản scan hoặc ảnh, ReMind dùng OCR tiếng Việt + tiếng Anh ngay trên máy. Câu hỏi có trích đoạn nguồn để kiểm tra trước khi lưu.</p></div>'+
 '<div class="ollama-box hidden" id="ollama-box"><div class="ollama-head"><div><b>AI cục bộ với Ollama</b><p>Model chạy trên máy; không gửi tài liệu tới dịch vụ đám mây.</p></div><span class="status-pill" id="ollama-status">Chưa kiểm tra</span></div><label>Model<input class="field" id="ollama-model" value="qwen2.5:1.5b"></label><div class="ollama-buttons"><button class="secondary-btn" id="check-ollama">↻ Kiểm tra</button><button class="secondary-btn" id="download-ollama">↓ Tải model</button></div><div class="progress-wrap hidden" id="ollama-progress-wrap"><div class="progress-label"><span id="ollama-progress-text">Đang tải...</span><span id="ollama-progress-percent">0%</span></div><div class="track"><div class="fill" id="ollama-progress-bar" style="width:0%"></div></div></div><p class="notice">Cần cài Ollama một lần từ <a href="https://ollama.com/download/windows" target="_blank" rel="noreferrer">ollama.com/download/windows</a>.</p></div>'+
 '<label>Nội dung tài liệu<textarea id="ai-text" class="ai-text" placeholder="Dán nội dung bài học hoặc đề cương vào đây..."></textarea></label><div class="file-picker-line"><button class="secondary-btn" id="choose-file">📎 Chọn PDF / DOCX / XLSX / TXT / MD / CSV / ẢNH</button><span id="file-name" class="notice">Chưa chọn tài liệu</span></div>'+
 '<div class="ocr-progress hidden" id="ocr-progress"><span id="ocr-progress-text">Đang nhận diện chữ...</span><div class="track"><div class="fill" id="ocr-progress-bar" style="width:0%"></div></div></div>'+
 '<div class="error hidden" id="ai-error"></div><button class="primary-btn full-width" id="generate-ai">✦ Tạo flashcards</button><p class="notice">Ảnh/PDF scan: OCR chạy cục bộ, cần tải dữ liệu OCR lần đầu. Sau khi tải xong có thể dùng offline. Chữ viết tay hoặc ảnh mờ có thể nhận sai.</p></div>'+
 '<aside><div class="panel guide"><h3>Quy trình tạo thẻ</h3><div class="guide-row"><b>01 · Chọn tài liệu</b><small>PDF, Word, Excel XLSX (cột A: câu hỏi, cột B: đáp án), TXT, ảnh JPG/PNG.</small></div><div class="guide-row"><b>02 · Đọc & trích ý</b><small>OCR nếu file là ảnh hoặc PDF scan.</small></div><div class="guide-row"><b>03 · Duyệt thẻ</b><small>Kiểm tra nguồn, sửa đáp án rồi mới lưu.</small></div><div class="guide-row"><b>04 · Ôn tập</b><small>Thẻ mới sẽ nằm trong bộ thẻ đã chọn.</small></div></div><div class="panel guide"><h3>Hai chế độ</h3><p class="sub">Offline quy tắc: hoàn toàn miễn phí, không phải LLM. Ollama: dùng model mã nguồn mở local, cần tải model và có RAM phù hợp.</p></div></aside></div><div id="ai-results"></div>';
}
function chapterLabelForCard(card){
 const explicit=String(card.chapter||'').trim();if(explicit)return explicit;
 const tags=Array.isArray(card.tags)?card.tags:[];
 const chapter=tags.find(tag=>/^(chương|chuong|bài|bai|phần|phan|chapter)\b/i.test(String(tag).trim()));
 return chapter||tags[0]||deckName(card.deckId);
}
function weaknessGroups(){
 const chapterMap=new Map(),typeMap=new Map();
 for(const log of data.logs){
  const card=data.cards.find(item=>item.id===log.cardId);
  if(!card)continue;
  const chapter=chapterLabelForCard(card);
  const type=log.questionType||'Chưa phân loại';
  const elapsed=Math.max(0,Number(log.durationMs)||0);
  const wrong=log.correct===false||log.rating==='again';
  for(const [map,key] of [[chapterMap,chapter],[typeMap,type]]){
   const item=map.get(key)||{name:key,attempts:0,wrong:0,totalMs:0,timed:0};
   item.attempts++;if(wrong)item.wrong++;
   if(elapsed>0){item.totalMs+=elapsed;item.timed++}
   map.set(key,item);
  }
 }
 const finish=map=>Array.from(map.values()).map(item=>({
  ...item,
  accuracy:item.attempts?Math.round((item.attempts-item.wrong)/item.attempts*100):0,
  averageSeconds:item.timed?Math.round(item.totalMs/item.timed/1000):0
 }));
 return {
  chapters:finish(chapterMap).sort((a,b)=>a.accuracy-b.accuracy||b.attempts-a.attempts),
  types:finish(typeMap).sort((a,b)=>a.accuracy-b.accuracy)
 };
}
function gamificationSummary(){
 const xp=data.logs.reduce((sum,log)=>sum+Math.max(0,Number(log.points??(log.correct===true?3:0))||0),0);
 const level=Math.floor(xp/100)+1,progress=xp%100,accuracyRate=data.logs.length?Math.round(data.logs.filter(log=>log.correct===true).length/data.logs.length*100):0;
 const badges=[
  {icon:'🌱',name:'Bắt đầu học',hint:'Hoàn thành lượt ôn đầu tiên',unlocked:data.logs.length>=1},
  {icon:'🔥',name:'Bền bỉ',hint:'Chuỗi học 3 ngày',unlocked:streak()>=3},
  {icon:'🏅',name:'50 lượt ôn',hint:'Hoàn thành 50 lượt đánh giá',unlocked:data.logs.length>=50},
  {icon:'🎯',name:'Chính xác',hint:'Đạt từ 80% sau ít nhất 20 câu',unlocked:data.logs.length>=20&&accuracyRate>=80},
  {icon:'📚',name:'Thư viện',hint:'Sở hữu 100 flashcard',unlocked:data.cards.length>=100},
  {icon:'🖼️',name:'Thị giác',hint:'Tạo thẻ Image Occlusion đầu tiên',unlocked:data.cards.some(card=>card.occlusion)}
 ];
 return {xp,level,progress,accuracyRate,badges,unlocked:badges.filter(b=>b.unlocked).length};
}
function weaknessPanel(){
 const groups=weaknessGroups();
 const chapterRows=groups.chapters.slice(0,7).map(item=>'<tr><td><b>'+esc(item.name)+'</b></td><td>'+item.attempts+'</td><td><strong>'+item.accuracy+'%</strong></td><td>'+item.wrong+'</td><td>'+item.averageSeconds+'s</td></tr>').join('');
 const typeRows=groups.types.map(item=>'<tr><td><b>'+esc(({flashcard:'Flashcard',mcq:'Trắc nghiệm',cloze:'Điền khuyết',tf:'Đúng / Sai'})[item.name]||item.name)+'</b></td><td>'+item.attempts+'</td><td>'+item.accuracy+'%</td><td>'+item.averageSeconds+'s</td></tr>').join('');
 return '<div class="panel form-panel"><div class="panel-title"><span>⌁</span><h3>Phân tích điểm yếu</h3></div><p class="sub">Xếp theo độ chính xác thấp nhất. Thời gian trung bình được tính từ các lượt ôn mới có ghi nhận thời gian trả lời.</p><div class="analytics-grid"><div><h4>Chương / nhóm tag cần ôn lại</h4>'+ (chapterRows?'<table class="analytics-table"><thead><tr><th>Nhóm kiến thức</th><th>Lượt</th><th>Đúng</th><th>Sai</th><th>TB</th></tr></thead><tbody>'+chapterRows+'</tbody></table>':'<div class="analytics-empty">Chưa đủ dữ liệu. Hãy gắn tag theo chương cho flashcard.</div>')+'</div><div><h4>Dạng câu hỏi hay sai</h4>'+(typeRows?'<table class="analytics-table"><thead><tr><th>Dạng</th><th>Lượt</th><th>Đúng</th><th>TB</th></tr></thead><tbody>'+typeRows+'</tbody></table>':'<div class="analytics-empty">Dữ liệu dạng câu hỏi sẽ tích lũy sau các phiên ôn mới.</div>')+'</div></div><p class="notice">Lưu ý: dữ liệu cũ chưa có thời gian trả lời hoặc loại câu hỏi có thể được hiển thị là chưa phân loại. Tag theo chương giúp phân tích chính xác hơn.</p></div>';
}
function gamificationPanel(){
 const game=gamificationSummary();
 return '<div class="panel form-panel"><div class="panel-title"><span>✦</span><h3>Level, XP và huy hiệu</h3></div><div class="gamification-head"><div class="gamification-level">'+game.level+'</div><div class="gamification-copy"><b>Level '+game.level+' · '+game.xp+' XP</b><small>'+game.progress+'/100 XP để lên Level '+(game.level+1)+' · '+game.unlocked+'/'+game.badges.length+' huy hiệu đã mở</small></div></div><div class="xp-track"><i style="width:'+game.progress+'%"></i></div><div class="badge-grid">'+game.badges.map(badge=>'<div class="badge-item '+(badge.unlocked?'unlocked':'')+'"><span>'+badge.icon+'</span><b>'+esc(badge.name)+'</b><small>'+esc(badge.hint)+'</small></div>').join('')+'</div><p class="notice">XP được cộng từ mức tự đánh giá. Bảng xếp hạng lớp/trường chưa bật vì ứng dụng hiện chưa có hệ thống tài khoản và máy chủ đồng bộ công khai.</p></div>';
}
function statsPage(){
 const learned=data.cards.filter(c=>c.reps>=2).length,pct=Math.round(learned/Math.max(1,data.cards.length)*100);
 return pageHead('Thống kê học tập','Theo dõi tiến bộ, chương yếu, thời gian trả lời và lịch ôn FSRS.')+statCards()+
 '<div class="panel"><h3>Hoạt động 7 ngày</h3><p class="sub">Số lượt ôn tập theo ngày</p>'+chart()+'</div>'+
 '<div class="analytics-grid"><div class="panel"><h3>Thời gian và tiến độ</h3><p class="sub">Đã học vững '+learned+'/'+data.cards.length+' thẻ ('+pct+'%).</p><div class="track"><div class="fill" style="width:'+pct+'%"></div></div><p class="notice">Các thẻ có trạng thái FSRS lưu riêng độ khó và độ ổn định; lịch tiếp theo không còn chỉ dựa vào phần trăm tổng.</p></div><div class="panel"><h3>Trạng thái ôn tập</h3><p class="sub">'+data.cards.filter(c=>Number(c.dueAt||0)<=now()).length+' thẻ đến hạn · '+data.cards.filter(c=>c.srsEngine==='FSRS-7').length+' thẻ đã có lịch FSRS.</p><p class="notice">Thẻ cũ được chuyển sang FSRS dần khi được đánh giá lại, không tự bịa lịch sử ôn trước đó.</p></div></div>'+
 weaknessPanel()+gamificationPanel()+
 '<div class="panel form-panel"><h3>Tiến độ theo bộ thẻ</h3>'+data.decks.map(d=>{const cards=data.cards.filter(c=>c.deckId===d.id),k=cards.filter(c=>c.reps>=2).length;return '<div class="deck-progress-row"><div class="meta"><span class="deck-stat-icon">'+deckIconMarkup(d)+'</span><b>'+esc(d.name)+'</b><span>'+k+'/'+cards.length+' thẻ</span></div><div class="track"><div class="fill" style="width:'+(cards.length?k/cards.length*100:0)+'%;background:'+d.color+'"></div></div></div>'}).join('')+'</div>';
}
function settingsPage(){
 return pageHead('Cài đặt','Tùy chỉnh trải nghiệm và sao lưu dữ liệu.')+
 '<div class="settings"><div class="panel form-panel"><h3>Trải nghiệm</h3><div class="setting"><div class="copy"><b>Giao diện tối</b><small>Giảm độ sáng khi học buổi tối</small></div><button class="secondary-btn" id="toggle-theme">'+(data.theme==='dark'?'Đang bật':'Đang tắt')+'</button></div><div class="setting"><div class="copy"><b>Mục tiêu ôn tập mỗi ngày</b><small>Số lượt đánh giá flashcard</small></div><select id="daily-goal">'+[10,15,20,30,40,50,75,100].map(n=>'<option '+(data.dailyGoal===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div></div>'+
 '<div class="panel form-panel"><h3>Dữ liệu & sao lưu</h3><p class="sub">Flashcards và ảnh lưu trên PC. Xuất bản sao lưu định kỳ để tránh mất dữ liệu.</p><div class="data-actions"><button class="secondary-btn" id="export">↓ Xuất bản sao lưu JSON</button><button class="secondary-btn" id="import-btn">↑ Nhập bản sao lưu JSON</button><input id="import-file" type="file" accept=".json" class="hidden"></div><p class="notice">'+data.decks.length+' bộ thẻ · '+data.cards.length+' flashcards · '+data.logs.length+' lượt ôn tập</p></div></div>';
}

/* ---------- Deck settings and visual identity ---------- */
function openDeckModal(deckId){
 const existing=data.decks.find(d=>d.id===deckId);
 const d=existing||{id:null,name:'',subject:'Hóa học',icon:'⚗️',color:'#239b78',description:'',iconImage:null,settings:{dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false}};
 d.settings=Object.assign({dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false},d.settings||{});
 const subject=subjectInfo(d.subject);
 pendingDeckIconImage=safeDeckImage(d.iconImage);
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='editor-modal';
 modal.innerHTML='<div class="modal-card"><div class="modal-head"><div><div class="eyebrow">DECK CUSTOMIZATION</div><h2>'+(existing?'Tùy chỉnh bộ thẻ':'Tạo bộ thẻ mới')+'</h2></div><button class="icon-btn" id="close-modal">×</button></div>'+
 '<form id="deck-form"><label>Tên bộ thẻ<input class="field" id="deck-edit-name" maxlength="80" required value="'+esc(d.name)+'" placeholder="Ví dụ: Polymer – Hóa 12"></label>'+
 '<div class="form-grid"><label>Môn học<select id="deck-edit-subject">'+SUBJECTS.map(s=>'<option value="'+esc(s.name)+'" '+(d.subject===s.name?'selected':'')+'>'+s.icon+' '+esc(s.name)+'</option>').join('')+'</select></label><label>Màu chủ đạo<input type="color" class="field color-field" id="deck-edit-color" value="'+esc(d.color||subject.ink)+'"></label></div>'+
 '<label>Biểu tượng bộ thẻ</label><div class="icon-picker">'+ICONS.map(icon=>'<button type="button" class="icon-choice '+(icon===d.icon?'active':'')+'" data-icon-choice="'+esc(icon)+'">'+icon+'</button>').join('')+'</div>'+
 '<div class="deck-logo-uploader"><div class="deck-logo-preview" id="deck-logo-preview">'+(pendingDeckIconImage?'<img src="'+pendingDeckIconImage+'" alt="Logo bộ thẻ">':'<span>'+esc(d.icon||subject.icon)+'</span>')+'</div><div class="deck-logo-controls"><b>Logo ảnh riêng</b><input class="field" id="deck-logo-file" type="file" accept="image/png,image/jpeg,image/webp"><button class="text-btn" type="button" id="deck-logo-remove">Gỡ logo ảnh</button><small>Ảnh được nén và lưu cục bộ cùng bộ thẻ.</small></div></div>'+
 '<label>Mô tả<input class="field" id="deck-edit-description" maxlength="160" value="'+esc(d.description||'')+'" placeholder="Mô tả ngắn về nội dung bộ thẻ"></label>'+
 '<div class="form-grid"><label>Mục tiêu ôn mỗi ngày<input class="field" type="number" min="1" max="200" id="deck-daily-goal" value="'+Number(d.settings.dailyGoal||20)+'"></label><label>Số thẻ tối đa mỗi phiên<input class="field" type="number" min="1" max="200" id="deck-session-limit" value="'+Number(d.settings.sessionLimit||20)+'"></label></div>'+
 '<div class="form-grid"><label>Chế độ ôn mặc định<select id="deck-practice-mode">'+MODES.map(m=>'<option value="'+m.id+'" '+(d.settings.mode===m.id?'selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></label><label>Thứ tự thẻ<select id="deck-practice-order"><option value="random" '+(d.settings.order==='random'?'selected':'')+'>Trộn ngẫu nhiên</option><option value="deck" '+(d.settings.order==='deck'?'selected':'')+'>Theo thứ tự bộ thẻ</option><option value="due" '+(d.settings.order==='due'?'selected':'')+'>Ưu tiên thẻ đến hạn</option></select></label></div>'+
 '<div class="form-grid"><label class="check-setting"><input type="checkbox" id="deck-due-only" '+(d.settings.dueOnly?'checked':'')+'> Chỉ ôn thẻ đến hạn</label><label class="check-setting"><input type="checkbox" id="deck-weak-only" '+(d.settings.weakOnly?'checked':'')+'> Chỉ ôn thẻ còn yếu</label></div>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Hủy</button><button class="primary-btn">Lưu bộ thẻ</button></div></form></div>';
 document.body.appendChild(modal);let selectedIcon=d.icon||subject.icon;
 const logoFile=modal.querySelector('#deck-logo-file'),logoPreview=modal.querySelector('#deck-logo-preview');
 logoFile.onchange=async()=>{const file=logoFile.files[0];if(!file)return;try{pendingDeckIconImage=await compressImage(file);logoPreview.innerHTML='<img src="'+pendingDeckIconImage+'" alt="Logo bộ thẻ">'}catch(error){notify(error.message)}};
 modal.querySelector('#deck-logo-remove').onclick=()=>{pendingDeckIconImage=null;logoFile.value='';logoPreview.innerHTML='<span>'+esc(selectedIcon)+'</span>'};
 modal.querySelectorAll('[data-icon-choice]').forEach(b=>b.onclick=()=>{selectedIcon=b.dataset.iconChoice;modal.querySelectorAll('[data-icon-choice]').forEach(x=>x.classList.toggle('active',x===b))});
 const closeDeckModal=()=>{modal.remove();pendingDeckIconImage=null};
 modal.querySelector('#close-modal').onclick=modal.querySelector('#cancel-modal').onclick=closeDeckModal;
 modal.addEventListener('click',e=>{if(e.target===modal)closeDeckModal()});
 modal.querySelector('#deck-form').onsubmit=e=>{
  e.preventDefault();
  const name=modal.querySelector('#deck-edit-name').value.trim(),sub=modal.querySelector('#deck-edit-subject').value;
  const obj={id:d.id||uid(),name,subject:sub,icon:selectedIcon,iconImage:pendingDeckIconImage,color:modal.querySelector('#deck-edit-color').value,description:modal.querySelector('#deck-edit-description').value.trim(),settings:{dailyGoal:Math.max(1,Number(modal.querySelector('#deck-daily-goal').value)||20),sessionLimit:Math.max(1,Number(modal.querySelector('#deck-session-limit').value)||20),mode:modal.querySelector('#deck-practice-mode').value,order:modal.querySelector('#deck-practice-order').value,dueOnly:modal.querySelector('#deck-due-only').checked,weakOnly:modal.querySelector('#deck-weak-only').checked},createdAt:d.createdAt||now()};
  if(existing){Object.assign(existing,obj)}else{data.decks.push(obj);data.studyPrefs.selectedDeckIds.push(obj.id);data.studyPrefs.selectionConfigured=true}
  save();modal.remove();pendingDeckIconImage=null;render();notify(existing?'Đã cập nhật bộ thẻ.':'Đã tạo bộ thẻ mới.');
 };
}
function drawOcclusionCanvas(canvas,masks,activeRect){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const draw=(mask,index,isActive=false)=>{
  const x=mask.x*canvas.width,y=mask.y*canvas.height,w=mask.w*canvas.width,h=mask.h*canvas.height;
  ctx.fillStyle=isActive?'rgba(42,105,220,.45)':'rgba(235,113,44,.82)';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#fff';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(String(index+1),x+w/2,y+h/2);
 };
 (masks||[]).forEach((mask,index)=>draw(mask,index));
 if(activeRect){
  const x=Math.min(activeRect.x,activeRect.x+activeRect.w),y=Math.min(activeRect.y,activeRect.y+activeRect.h);
  const w=Math.abs(activeRect.w),h=Math.abs(activeRect.h);
  ctx.fillStyle='rgba(42,105,220,.3)';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#2a69dc';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
 }
}
function imageOcclusionStudyMarkup(card,reveal=false){
 const occlusion=card?.occlusion;
 const imageData=occlusion?.imageData||data.occlusionAssets?.[occlusion?.assetId]||'';
 if(!imageData||!Array.isArray(occlusion.masks))return '';
 const image=esc(imageData);
 if(reveal)return '<div class="occlusion-study-image"><img src="'+image+'" alt="Sơ đồ đã mở đáp án"></div>';
 const mask=occlusion.masks[Number(occlusion.maskIndex)||0];
 if(!mask)return '<div class="occlusion-study-image"><img src="'+image+'" alt="Sơ đồ"></div>';
 return '<div class="occlusion-study-image"><img src="'+image+'" alt="Sơ đồ có vùng che"><div class="occlusion-mask" style="left:'+(mask.x*100)+'%;top:'+(mask.y*100)+'%;width:'+(mask.w*100)+'%;height:'+(mask.h*100)+'%"><span>'+(Number(occlusion.maskIndex)+1)+'</span></div></div>';
}
function openOcclusionModal(){
 if(!data.decks.length){notify('Hãy tạo bộ thẻ trước khi tạo Image Occlusion.');return}
 let imageData=null,masks=[],drag=null,canvasSize={width:0,height:0};
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='occlusion-modal';
 modal.innerHTML='<div class="modal-card large occlusion-modal"><div class="modal-head"><div><div class="eyebrow">IMAGE OCCLUSION</div><h2>Tạo thẻ che ảnh</h2><p class="sub">Tải sơ đồ, bảng tuần hoàn, hình giải phẫu hoặc công thức, rồi vẽ các vùng cần che.</p></div><button class="icon-btn" id="occlusion-close">×</button></div>'+
 '<label>Bộ thẻ lưu kết quả<select class="field" id="occlusion-deck">'+data.decks.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>').join('')+'</select></label>'+
 '<label>Chọn ảnh PNG / JPG / WEBP<input class="field" id="occlusion-file" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
 '<div class="occlusion-stage-wrap"><div id="occlusion-stage" class="occlusion-stage"><div class="occlusion-empty" id="occlusion-empty">Chưa có ảnh. Tải sơ đồ lên để bắt đầu vẽ vùng che.</div><img id="occlusion-preview" alt="Ảnh gốc" hidden><canvas id="occlusion-canvas" hidden></canvas></div></div>'+
 '<div class="occlusion-actions"><span id="occlusion-count">0 vùng đã đánh dấu</span><button class="secondary-btn" id="occlusion-undo" type="button">Hoàn tác vùng cuối</button><button class="secondary-btn" id="occlusion-clear" type="button">Xóa tất cả vùng</button></div>'+
 '<label>Câu hỏi cho mỗi vùng<input class="field" id="occlusion-question" value="Phần được che trong hình là gì?"></label>'+
 '<label>Đáp án từng vùng (mỗi dòng một đáp án)<textarea class="field" id="occlusion-labels" rows="4" placeholder="Ví dụ: Anot&#10;Catot&#10;Cầu muối"></textarea></label>'+
 '<label>Tags / chương<input class="field" id="occlusion-tags" placeholder="Ví dụ: điện phân, chương 5"></label>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="occlusion-cancel">Hủy</button><button type="button" class="primary-btn" id="occlusion-save">Tạo flashcard theo từng vùng che</button></div></div>';
 document.body.appendChild(modal);
 const $m=selector=>modal.querySelector(selector);
 const img=$m('#occlusion-preview'),canvas=$m('#occlusion-canvas');
 const close=()=>modal.remove();
 $m('#occlusion-close').onclick=$m('#occlusion-cancel').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close()});
 function refresh(){
  $m('#occlusion-count').textContent=masks.length+' vùng đã đánh dấu';
  drawOcclusionCanvas(canvas,masks,null);
 }
 function resizeCanvas(){
  if(!img.complete||!img.naturalWidth)return;
  canvas.width=Math.max(1,Math.round(img.clientWidth));
  canvas.height=Math.max(1,Math.round(img.clientHeight));
  canvas.style.width=img.clientWidth+'px';canvas.style.height=img.clientHeight+'px';
  canvasSize={width:canvas.width,height:canvas.height};refresh();
 }
 $m('#occlusion-file').onchange=async event=>{
  const file=event.target.files[0];if(!file)return;
  try{
   imageData=await compressImage(file);masks=[];
   img.onload=()=>{img.hidden=false;canvas.hidden=false;$m('#occlusion-empty').hidden=true;resizeCanvas()};
   img.src=imageData;
  }catch(error){notify(error.message)}
 };
 canvas.addEventListener('pointerdown',event=>{
  if(!imageData)return;
  const rect=canvas.getBoundingClientRect();
  drag={x:(event.clientX-rect.left)/canvasSize.width,y:(event.clientY-rect.top)/canvasSize.height};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!drag)return;
  const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/canvasSize.width,y=(event.clientY-rect.top)/canvasSize.height;
  drawOcclusionCanvas(canvas,masks,{x:drag.x*canvasSize.width,y:drag.y*canvasSize.height,w:(x-drag.x)*canvasSize.width,h:(y-drag.y)*canvasSize.height});
 });
 canvas.addEventListener('pointerup',event=>{
  if(!drag)return;
  const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/canvasSize.width,y=(event.clientY-rect.top)/canvasSize.height;
  const left=Math.max(0,Math.min(drag.x,x)),top=Math.max(0,Math.min(drag.y,y));
  const width=Math.min(1-left,Math.abs(x-drag.x)),height=Math.min(1-top,Math.abs(y-drag.y));
  if(width>.015&&height>.015)masks.push({x:left,y:top,w:width,h:height});
  drag=null;refresh();
 });
 $m('#occlusion-undo').onclick=()=>{masks.pop();refresh()};
 $m('#occlusion-clear').onclick=()=>{masks=[];refresh()};
 $m('#occlusion-save').onclick=()=>{
  if(!imageData||!masks.length){notify('Hãy tải ảnh và vẽ ít nhất một vùng cần che.');return}
  const deckId=$m('#occlusion-deck').value;
  const questionPrefix=$m('#occlusion-question').value.trim()||'Phần được che trong hình là gì?';
  const labels=$m('#occlusion-labels').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const tags=$m('#occlusion-tags').value.split(',').map(x=>x.trim()).filter(Boolean);
  const maskCopies=masks.map(mask=>({...mask}));
  const assetId='occlusion-'+uid();data.occlusionAssets[assetId]=imageData;
  masks.forEach((mask,index)=>{
   const answer=labels[index]||('Vùng được đánh dấu số '+(index+1));
   data.cards.unshift({
    id:uid(),deckId,question:questionPrefix+' (vùng '+(index+1)+')',answer,
    tags:['Image Occlusion',...tags].slice(0,12),image:null,answerImage:null,
    occlusion:{assetId:assetId,masks:maskCopies,maskIndex:index},preferredMode:'flashcard',chapter:tags.find(tag=>/chương|bài|phần/i.test(tag))||'',difficulty:'medium',
    createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0
   });
  });
  save();close();render();notify('Đã tạo '+masks.length+' thẻ che ảnh trong bộ thẻ.');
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
 '<label>Chương<input class="field" id="edit-card-chapter" maxlength="100" value="'+esc(c.chapter||'')+'" placeholder="Ví dụ: Chương 2 – Nhiệt học"></label>'+
 '<label>Tags (ngăn cách bằng dấu phẩy)<input class="field" id="edit-card-tags" value="'+esc((c.tags||[]).join(', '))+'"></label>'+
 '<label>Kiểu thẻ<select class="field" id="edit-card-mode"><option value="flashcard">Flashcard thông thường</option><option value="mcq">Trắc nghiệm nhiều lựa chọn</option><option value="cloze">Điền khuyết</option><option value="tf">Đúng / Sai</option></select></label>'+
 '<div id="manual-mode-fields"></div>'+
 '<div class="form-grid">'+imageField('question-image','Ảnh ở mặt trước')+imageField('answer-image','Ảnh ở mặt sau')+'</div>'+
 '<div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Hủy</button><button class="primary-btn">Lưu flashcard</button></div></form></div>';
 document.body.appendChild(modal);
 const modeSelect=modal.querySelector('#edit-card-mode');
 const modeFields=modal.querySelector('#manual-mode-fields');
 modeSelect.value=['flashcard','mcq','cloze','tf'].includes(c.preferredMode)?c.preferredMode:'flashcard';
 const modeValues={
  mcq:(Array.isArray(c.choices)?c.choices:[]).join('\n'),
  cloze:c.clozeText||'',
  tfStatement:c.tfStatement||'',
  tfAnswer:c.tfAnswer||'Đúng'
 };
 function rememberModeFields(){
  const choices=modal.querySelector('#edit-card-choices');
  const cloze=modal.querySelector('#edit-card-cloze');
  const statement=modal.querySelector('#edit-card-statement');
  const answer=modal.querySelector('#edit-card-tf-answer');
  if(choices)modeValues.mcq=choices.value;
  if(cloze)modeValues.cloze=cloze.value;
  if(statement)modeValues.tfStatement=statement.value;
  if(answer)modeValues.tfAnswer=answer.value;
 }
 function renderModeFields(){
  const mode=modeSelect.value;
  if(mode==='mcq'){
   modeFields.innerHTML='<div class="manual-type-box"><b>Các lựa chọn trắc nghiệm</b><p class="sub">Mỗi dòng là một lựa chọn. Phải có từ 2 đến 5 lựa chọn và một lựa chọn phải trùng chính xác với đáp án ở Mặt sau.</p><textarea class="field" id="edit-card-choices" rows="5" placeholder="A. ...&#10;B. ...&#10;C. ...&#10;D. ...">'+esc(modeValues.mcq)+'</textarea></div>';
  }else if(mode==='cloze'){
   modeFields.innerHTML='<div class="manual-type-box"><b>Câu có chỗ trống</b><p class="sub">Nhập câu đầy đủ và đặt vị trí cần điền bằng ít nhất 3 dấu gạch dưới hoặc {{blank}}. Đáp án ở Mặt sau là phần còn thiếu.</p><textarea class="field" id="edit-card-cloze" rows="3" placeholder="Ví dụ: Định luật Boyle: pV = ______">'+esc(modeValues.cloze)+'</textarea></div>';
  }else if(mode==='tf'){
   modeFields.innerHTML='<div class="manual-type-box"><b>Mệnh đề cần đánh giá</b><textarea class="field" id="edit-card-statement" rows="3" placeholder="Nhập một nhận định để người học chọn Đúng hoặc Sai">'+esc(modeValues.tfStatement)+'</textarea><label>Đáp án đúng<select class="field" id="edit-card-tf-answer"><option value="Đúng" '+(modeValues.tfAnswer==='Đúng'?'selected':'')+'>Đúng</option><option value="Sai" '+(modeValues.tfAnswer==='Sai'?'selected':'')+'>Sai</option></select></label><p class="sub">Mặt sau vẫn dùng làm phần giải thích / kiến thức đúng.</p></div>';
  }else{
   modeFields.innerHTML='<p class="notice manual-type-hint">Flashcard thông thường: người học đọc câu hỏi, tự trả lời rồi lật thẻ để xem đáp án.</p>';
  }
 }
 modeSelect.addEventListener('change',()=>{rememberModeFields();renderModeFields()});
 renderModeFields();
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
  rememberModeFields();
  const question=modal.querySelector('#edit-card-question').value.trim();
  const answer=modal.querySelector('#edit-card-answer').value.trim();
  const preferredMode=modeSelect.value;
  const special={choices:null,clozeText:'',tfStatement:'',tfAnswer:''};
  if(preferredMode==='mcq'){
   const choices=modeValues.mcq.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
   const unique=[...new Map(choices.map(value=>[normalizeAnswer(value),value])).values()];
   if(unique.length<2||unique.length>5||!unique.some(value=>normalizeAnswer(value)===normalizeAnswer(answer))){
    notify('Trắc nghiệm cần 2–5 lựa chọn; một lựa chọn phải trùng với đáp án ở Mặt sau.');return;
   }
   special.choices=unique;
  }else if(preferredMode==='cloze'){
   if(!/(?:_{3,}|\{\{blank\}\})/i.test(modeValues.cloze)){
    notify('Câu điền khuyết phải có chỗ trống bằng ___ hoặc {{blank}}.');return;
   }
   special.clozeText=modeValues.cloze.trim();
  }else if(preferredMode==='tf'){
   if(!modeValues.tfStatement.trim()){
    notify('Hãy nhập mệnh đề cần đánh giá Đúng / Sai.');return;
   }
   special.tfStatement=modeValues.tfStatement.trim();
   special.tfAnswer=modeValues.tfAnswer;
  }
  const obj={id:c.id||uid(),deckId:modal.querySelector('#edit-card-deck').value,question,answer,chapter:modal.querySelector('#edit-card-chapter').value.trim(),tags:modal.querySelector('#edit-card-tags').value.split(',').map(x=>x.trim()).filter(Boolean),preferredMode,choices:special.choices,clozeText:special.clozeText,tfStatement:special.tfStatement,tfAnswer:special.tfAnswer,image:pendingImage,answerImage:pendingAnswerImage,createdAt:c.createdAt||now(),dueAt:c.dueAt||now(),interval:c.interval||0,ease:c.ease||2.5,reps:c.reps||0,lapses:c.lapses||0};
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
function clearSessionCountdown(){
 if(sessionTimerHandle){clearInterval(sessionTimerHandle);sessionTimerHandle=null}
}
function formatCountdown(milliseconds){
 const seconds=Math.max(0,Math.ceil(milliseconds/1000));
 const minutes=Math.floor(seconds/60),remaining=seconds%60;
 return String(minutes).padStart(2,'0')+':'+String(remaining).padStart(2,'0');
}
function pomodoroSettings(mode){return window.ReMindStudyUtils.getPomodoroSettings(mode);}

function sessionTimerText(){
 if(!session)return '';
 if(session.pomodoroMode&&session.pomodoroMode!=='off'){
  const remaining=Number(session.phaseDeadline||0)-now();
  const label=session.pomodoroPhase==='work'?'Tập trung':session.pomodoroPhase==='long_break'?'Nghỉ dài':'Nghỉ ngắn';
  return (session.pomodoroPhase==='work'?'⏱ ':'☕ ')+formatCountdown(remaining)+' · '+label;
 }
 return session.deadline?'⏱ '+formatCountdown(session.deadline-now()):'';
}
function updateSessionCountdown(){
 if(!session)return;
 const currentTime=now();
 if(session.deadline&&currentTime>=session.deadline){
  clearSessionCountdown();session.goalExpired=true;session.index=session.cards.length;
  notify('Đã hết thời gian mục tiêu. Phiên ôn tập được tổng kết.');render();return;
 }
 if(session.pomodoroMode&&session.pomodoroMode!=='off'&&session.phaseDeadline&&currentTime>=session.phaseDeadline){
  const config=pomodoroSettings(session.pomodoroMode);
  if(session.pomodoroPhase==='work'){
   session.pomodoroRound=(Number(session.pomodoroRound)||0)+1;
   const isLongBreak=session.pomodoroRound%4===0;
   session.pomodoroPhase=isLongBreak?'long_break':'short_break';
   session.phaseDeadline=currentTime+(isLongBreak?config.longBreak:config.shortBreak)*60000;
   notify(isLongBreak?'Đã hoàn thành 4 vòng. Nghỉ dài 15 phút nhé!':'Đã hết một vòng tập trung. Nghỉ ngắn một chút nhé!');
  }else{
   session.pomodoroPhase='work';
   session.phaseDeadline=currentTime+config.work*60000;
   notify('Hết giờ nghỉ. Quay lại phiên học nào!');
  }
 }
 const el=$('#session-countdown');
 if(el)el.textContent=sessionTimerText();
}
function startSessionCountdown(){
 clearSessionCountdown();
 if(!session||session.goalExpired||(!session.deadline&&!session.phaseDeadline))return;
 updateSessionCountdown();
 sessionTimerHandle=setInterval(updateSessionCountdown,1000);
}
function startSession(preferredDeckId){
 const ids=preferredDeckId?[preferredDeckId]:getSelectedDeckIds();
 if(!ids.length){notify('Hãy chọn ít nhất một bộ thẻ để bắt đầu ôn tập.');return}
 const deck=preferredDeckId?data.decks.find(d=>d.id===preferredDeckId):(ids.length===1?data.decks.find(d=>d.id===ids[0]):null);
 const p=deck?Object.assign({},data.studyPrefs,deck.settings||{}):data.studyPrefs;
 let list=deckCards(ids);
 if(p.dueOnly){const dueCards=list.filter(c=>c.dueAt<=now());if(dueCards.length)list=dueCards;else notify('Không có thẻ đến hạn. Đang chuyển sang toàn bộ thẻ của bộ đã chọn.')}
 if(p.weakOnly){
  const weak=list.filter(c=>Number(c.reps||0)===0||Number(c.lapses||0)>0||Number(c.ease||2.5)<2.3||Number(c.fsrs?.difficulty||0)>=7||Number(c.fsrs?.stability||99)<1);
  if(weak.length)list=weak;else notify('Chưa có thẻ yếu. Đang ôn toàn bộ bộ thẻ.');
 }
 if(p.order==='due')list.sort((a,b)=>(a.dueAt||0)-(b.dueAt||0));
 else if(p.order==='random')list=shuffle(list);
 else list.sort((a,b)=>ids.indexOf(a.deckId)-ids.indexOf(b.deckId));
 const fallbackCount=deck?Number(deck.settings?.sessionLimit||p.questionCount||20):Number(p.questionCount||20);
 const count=Math.max(1,Math.min(200,Number(p.goalCount)||fallbackCount));
 list=list.slice(0,Math.max(1,count));
 if(!list.length){notify('Bộ thẻ này chưa có flashcard.');return}
 if(deck)deck.lastOpened=now();
 const goalMinutes=Math.max(0,Math.min(240,Number(p.goalMinutes)||0));
 const sessionStart=now();
 session={cards:list.map(c=>c.id),deckIds:ids.slice(),mixDecks:ids.length>1,index:0,mode:p.mode||'mixed',correct:0,wrong:0,done:0,points:0,maxPoints:0,questionStartedAt:sessionStart,startedAt:sessionStart,goalCount:count,goalMinutes,deadline:goalMinutes?sessionStart+goalMinutes*60000:0,pomodoroMode:p.pomodoroMode||'off',pomodoroPhase:'work',pomodoroRound:0,phaseDeadline:(p.pomodoroMode&&p.pomodoroMode!=='off')?sessionStart+pomodoroSettings(p.pomodoroMode).work*60000:0};
 studyIndex=0;showAnswer=false;activeQuiz=null;quizState=null;save();go('study');
}
const getCurrentCard=()=>session?.cards?.length?data.cards.find(c=>c.id===session.cards[session.index]):null;
function actualMode(){if(session.mode!=='mixed')return session.mode;const preferred=getCurrentCard()?.preferredMode;if(['flashcard','mcq','cloze','tf'].includes(preferred))return preferred;return ['flashcard','mcq','cloze','tf'][session.index%4]}
function makeFalseStatement(answer){
 const text=String(answer||'');
 const swaps=[
  [/nhường electron/i,'nhận electron'],[/nhận electron/i,'nhường electron'],
  [/tăng số oxi hóa/i,'giảm số oxi hóa'],[/giảm số oxi hóa/i,'tăng số oxi hóa'],
  [/chất khử/i,'chất oxi hóa'],[/chất oxi hóa/i,'chất khử'],
  [/nóng chảy/i,'đông đặc'],[/đông đặc/i,'nóng chảy'],
  [/bay hơi/i,'ngưng tụ'],[/ngưng tụ/i,'bay hơi'],
  [/\banot\b/i,'catot'],[/\bcatot\b/i,'anot'],
  [/tỏa nhiệt/i,'thu nhiệt'],[/thu nhiệt/i,'tỏa nhiệt'],
  [/đồng biến/i,'nghịch biến'],[/nghịch biến/i,'đồng biến'],
  [/lớn hơn/i,'nhỏ hơn'],[/nhỏ hơn/i,'lớn hơn'],
  [/cao hơn/i,'thấp hơn'],[/thấp hơn/i,'cao hơn'],
  [/tăng lên/i,'giảm xuống'],[/giảm xuống/i,'tăng lên'],
  [/môi trường axit/i,'môi trường bazơ'],[/môi trường bazơ/i,'môi trường axit']
 ];
 for(const [pattern,replacement] of swaps){
  const match=text.match(pattern);
  if(match){
   const first=match[0][0],fixed=first===first.toUpperCase()?replacement[0].toUpperCase()+replacement.slice(1):replacement;
   return text.replace(pattern,fixed);
  }
 }
 if(/^\s*có\b/i.test(text))return text.replace(/^\s*có\b/i,'Không có');
 if(/^\s*không có\b/i.test(text))return text.replace(/^\s*không có\b/i,'Có');
 const number=text.match(/(?<![\p{L}\d])([+−-]?\d+(?:[.,]\d+)?)(?![\p{L}\d])/u);
 if(number){
  const value=Number(number[1].replace('−','-').replace(',','.'));
  if(Number.isFinite(value)&&Math.abs(value)<100000){
   const changed=String(Number((value+(value<0?-1:1)).toFixed(4)));
   return text.slice(0,number.index)+changed.replace('-',number[1].startsWith('−')?'−':'-')+text.slice(number.index+number[1].length);
  }
 }
 return null;
}
function makeQuiz(card,mode){
 const selectedIds=session?.cards?.map(id=>data.cards.find(c=>c.id===id)?.deckId).filter(Boolean)||[card.deckId];
 const pool=data.cards.filter(c=>c.id!==card.id&&selectedIds.includes(c.deckId)&&normalizeAnswer(c.answer)!==normalizeAnswer(card.answer));
 if(mode==='mcq'){
  const authoredChoices=Array.isArray(card.choices)?card.choices.map(value=>String(value||'').trim()).filter(Boolean):[];
  const uniqueAuthored=[...new Map(authoredChoices.map(value=>[normalizeAnswer(value),value])).values()];
  if(uniqueAuthored.length>=2&&uniqueAuthored.some(value=>normalizeAnswer(value)===normalizeAnswer(card.answer))){
   return {mode,question:card.question,choices:shuffle(uniqueAuthored),correct:card.answer};
  }
  const deck=data.decks.find(d=>d.id===card.deckId);
  const same=pool.filter(c=>c.deckId===card.deckId);
  const sameSubject=pool.filter(c=>c.deckId!==card.deckId&&data.decks.find(d=>d.id===c.deckId)?.subject===deck?.subject);
  const other=pool.filter(c=>c.deckId!==card.deckId&&!sameSubject.includes(c));
  const distractors=[],seen=new Set([normalizeAnswer(card.answer)]);
  for(const candidate of shuffle([...same,...sameSubject,...other])){
   const value=String(candidate.answer||'').trim(),key=normalizeAnswer(value);
   if(!value||!key||seen.has(key))continue;
   seen.add(key);distractors.push(value);
   if(distractors.length===3)break;
  }
  const choices=shuffle([card.answer,...distractors]);
  if(choices.length<2)return makeQuiz(card,'cloze');
  return {mode,question:card.question,choices,correct:card.answer};
 }
 if(mode==='tf'){
  if(card.tfStatement&&['Đúng','Sai'].includes(card.tfAnswer)){
   return {mode,question:card.question,statement:card.tfStatement,correct:card.tfAnswer,isTrue:card.tfAnswer==='Đúng',correctAnswer:card.answer};
  }
  const falseAnswer=makeFalseStatement(card.answer);
  if(!falseAnswer)return makeQuiz(card,'cloze');
  const isTrue=Math.random()>=.5;
  return {mode,question:card.question,statement:isTrue?card.answer:falseAnswer,correct:isTrue?'Đúng':'Sai',isTrue,correctAnswer:card.answer};
 }
 if(mode==='cloze'){
  if(card.clozeText&&/(?:_{3,}|\{\{blank\}\})/i.test(card.clozeText)){
   const blank=card.clozeText.replace(/(?:_{3,}|\{\{blank\}\})/i,'________');
   const full=card.clozeText.replace(/(?:_{3,}|\{\{blank\}\})/i,card.answer);
   return {mode,question:card.question,blank,correct:card.answer,full};
  }
  const words=card.answer.match(/[\p{L}\d][\p{L}\d-]{2,}/gu)||[];
  const candidates=words.filter(w=>w.length>=4&&!/^(trong|được|không|chất|phản|ứng|những|thành|phần|hoặc|với|của|các|một|như|đây|này)$/i.test(w));
  const token=candidates.sort((a,b)=>b.length-a.length)[0];
  if(!token)return {mode:'cloze',question:card.question,blank:'________',correct:card.answer,full:card.answer};
  return {mode,question:card.question,blank:card.answer.replace(token,'________'),correct:token,full:card.answer};
 }
 return {mode,question:card.question};
}
function renderStudy(){
 if(!session)return '<div class="empty"><h3>Chưa có phiên ôn tập</h3><button class="primary-btn" data-go="overview">Chọn bộ thẻ để ôn</button></div>';
 if(session.index>=session.cards.length)return renderSessionSummary();
 const card=getCurrentCard();if(!card){session.index++;return renderStudy()}
 const mode=actualMode();if(mode!=='flashcard'&&!activeQuiz)activeQuiz=makeQuiz(card,mode);const q=activeQuiz||{mode:'flashcard'};const questionMode=q.mode||mode;
 const progress=Math.round(session.index/session.cards.length*100);
 const photo=(!showAnswer||mode!=='flashcard')?(card.occlusion?imageOcclusionStudyMarkup(card,false):(card.image?'<img class="study-image" src="'+card.image+'" alt="Ảnh câu hỏi">':'')):'';
 const answerPhoto=showAnswer?(card.occlusion?imageOcclusionStudyMarkup(card,true):(card.answerImage?'<img class="study-image" src="'+card.answerImage+'" alt="Ảnh đáp án">':'')):'';
 let body='';
 if(questionMode==='flashcard'){
  body='<div class="flashcard-v2"><div class="flash-top"><span class="card-label">FLASHCARD</span><span class="meta">'+esc(deckName(card.deckId))+'</span></div><div class="flash-body">'+(!showAnswer?photo:'')+'<h2>'+esc(showAnswer?card.answer:card.question)+'</h2>'+(showAnswer?answerPhoto:'')+'</div><div class="flash-foot"><span>'+(showAnswer?'Bạn nhớ được đến đâu?':'Hãy tự trả lời trước khi lật thẻ')+'</span><button class="primary-btn" id="flip-card">'+(showAnswer?'Quay lại câu hỏi':'Hiện đáp án')+' ↻</button></div></div>'+
  (showAnswer?'<div class="rating-instruction">Tự đánh giá mức độ ghi nhớ. FSRS sẽ tự tính khoảng cách ôn tiếp theo dựa trên lịch sử của từng thẻ.</div><div class="rating-grid"><button class="rate again" data-review="again" '+(session.pendingReview?'disabled':'')+'>Chưa nhớ<small>0 điểm · Ôn lại sớm</small></button><button class="rate hard" data-review="hard" '+(session.pendingReview?'disabled':'')+'>Còn khó<small>1 điểm · Tăng nhẹ khoảng ôn</small></button><button class="rate good" data-review="good" '+(session.pendingReview?'disabled':'')+'>Đã nhớ<small>2 điểm · Khoảng ôn tiêu chuẩn</small></button><button class="rate easy" data-review="easy" '+(session.pendingReview?'disabled':'')+'>Rất dễ<small>3 điểm · Dãn khoảng ôn</small></button></div>':'');
 }else if(questionMode==='mcq'){
  body='<div class="quiz-card">'+photo+'<span class="card-label">TRẮC NGHIỆM · CHỌN 1 ĐÁP ÁN</span><h2>'+esc(q.question)+'</h2><div class="choice-list">'+q.choices.map((x,i)=>'<button class="choice '+(quizState?(x===q.correct?'correct':x===quizState.selected?'incorrect':''):'')+'" data-choice="'+i+'" '+(quizState?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+esc(x)+'</button>').join('')+'</div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+' <small>Đáp án: '+esc(q.correct)+'</small></div>':'')+'</div>';
 }else if(questionMode==='cloze'){
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐIỀN KHUYẾT · LÍ THUYẾT</span><h2>'+esc(q.question)+'</h2><div class="cloze-text">'+esc(q.blank).replace('________','<span class="blank-slot">________</span>')+'</div><input class="field cloze-input" id="cloze-answer" placeholder="Nhập từ hoặc cụm từ còn thiếu..." '+(quizState?'disabled':'')+'>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+'<small>Đáp án: '+esc(q.correct)+' · Đầy đủ: '+esc(q.full)+'</small></div>':'<button class="primary-btn" id="check-cloze">Kiểm tra đáp án</button>')+'</div>';
 }else{
  body='<div class="quiz-card">'+photo+'<span class="card-label">ĐÚNG / SAI · LÍ THUYẾT</span><h2>'+esc(q.question)+'</h2><div class="statement-box">'+esc(q.statement)+'</div><div class="tf-actions"><button class="tf-btn true" data-tf="Đúng" '+(quizState?'disabled':'')+'>✓ Đúng</button><button class="tf-btn false" data-tf="Sai" '+(quizState?'disabled':'')+'>✕ Sai</button></div>'+(quizState?'<div class="answer-feedback '+(quizState.isCorrect?'right':'wrong')+'">'+(quizState.isCorrect?'✓ Chính xác':'✕ Chưa chính xác')+'<small>Đáp án: '+esc(q.correct)+' · Kiến thức đúng: '+esc(card.answer)+'</small></div>':'')+'</div>';
 }
 return pageHead('Phiên ôn tập',(session.mixDecks?(session.deckIds.length+' bộ thẻ trộn chung'): 'Bộ thẻ đã chọn')+' · '+(session.index+1)+' / '+session.cards.length,'<button class="secondary-btn" id="end-session">Kết thúc</button>')+
 '<div class="session-progress"><div class="progress-track"><i style="width:'+progress+'%"></i></div><span>'+session.correct+' đúng · '+session.wrong+' sai · '+(session.points||0)+' điểm</span>'+((session.deadline||session.phaseDeadline)?'<b id="session-countdown">'+sessionTimerText()+'</b>':'')+'</div>'+
 '<div class="study-focus"><div class="study-focus-main">'+body+
 (questionMode!=='flashcard'&&quizState?.assessed?'<button class="primary-btn next-question" id="next-question">Câu tiếp theo →</button>':'')+
 (questionMode!=='flashcard'&&quizState?quizReviewControls():'')+
 '<div class="controls"><button class="secondary-btn" id="skip-question">Bỏ qua câu này →</button><small>Dạng: '+({flashcard:'Flashcard',mcq:'Nhiều lựa chọn',cloze:'Điền khuyết',tf:'Đúng / Sai'}[questionMode])+'</small></div></div>'+
 '<aside class="panel study-side"><h3>Tiến độ phiên học</h3><div class="study-score"><b>'+session.correct+'</b><small>Đúng</small><b>'+session.wrong+'</b><small>Sai</small></div><div class="guide-row"><b>'+esc(deckName(card.deckId))+'</b><small>'+esc(card.tags.join(' · '))+'</small></div><button class="text-btn" id="shuffle-remaining">⤨ Trộn phần còn lại</button></aside></div>';
}
function renderSessionSummary(){
 clearSessionCountdown();
 const total=session.correct+session.wrong,pct=total?Math.round(session.correct/total*100):0;
 const points=Number(session.points||0),maxPoints=Number(session.maxPoints||0),scorePct=window.ReMindStudyUtils.getSessionPercent(points,maxPoints);
 return '<div class="session-summary"><div class="summary-icon">🎉</div><div class="eyebrow">SESSION COMPLETED</div><h2>Hoàn thành phiên ôn tập!</h2><p>Bạn đã hoàn thành '+session.done+' thẻ.</p><div class="summary-stats"><div><b>'+points+'/'+maxPoints+'</b><small>Điểm tự đánh giá</small></div><div><b>'+scorePct+'%</b><small>Điểm quy đổi</small></div><div><b>'+pct+'%</b><small>Độ chính xác</small></div></div><div class="score-note">Mỗi câu tối đa 3 điểm. Flashcard được tính theo mức tự đánh giá; câu trắc nghiệm, điền khuyết và đúng/sai được chấm theo kết quả trả lời.</div><button class="primary-btn" id="repeat-session">↻ Ôn tập lại</button> <button class="secondary-btn" data-go="overview">Về trang chủ</button></div>';
}
async function scheduleSmart(card,rating){
 const level=window.ReMindStudyUtils.getReviewLevel(rating);
 if(window.remindAPI && typeof window.remindAPI.scheduleFsrsReview==='function'){
  try{
   const result=await window.remindAPI.scheduleFsrsReview({cardState:card.fsrs||null,rating});
   card.fsrs=result.cardState;
   card.dueAt=Number(result.dueAt)||now()+86400000;
   card.interval=Math.max(0,Number(result.intervalDays)||0);
   card.stability=Number(result.stability)||0;
   card.difficulty=Number(result.difficulty)||5;
   card.ease=Math.max(1.3,Math.min(3.0,3.4-(Number(result.difficulty)||5)*0.2));
   card.reps=Number(result.reps)||0;
   card.lapses=Number(result.lapses)||0;
   card.lastReviewed=now();
   card.srsEngine='FSRS-7';
   return {engine:'FSRS-7',intervalDays:card.interval};
  }catch(error){
   console.warn('FSRS review failed, using local SM-2 fallback:',error);
   notify('FSRS tạm thời không khả dụng. Đang dùng SM-2 dự phòng cho thẻ này.');
  }
 }
 schedule(card,rating);
 card.srsEngine='SM-2+';
 return {engine:'SM-2+',intervalDays:card.interval};
}
function schedule(card,rating){
 let interval=Number(card.interval||0),ease=Number(card.ease||2.5);
 if(rating==='again'){interval=10/1440;card.reps=0;card.lapses=(card.lapses||0)+1;ease=Math.max(1.3,ease-.2)}
 else if(rating==='hard'){interval=Math.max(1,interval===0?1:interval*0.8);ease=Math.max(1.3,ease-.15);card.reps=(card.reps||0)+1}
 else if(rating==='good'){interval=interval===0?1:interval===1?3:interval*ease;card.reps=(card.reps||0)+1}
 else{interval=interval===0?4:interval===1?5:interval*ease*1.3;ease=Math.min(3,ease+.15);card.reps=(card.reps||0)+1}
 const difficulty=Math.max(1,Math.min(10,Number(card.difficulty||5)+(rating==='again'?1.0:rating==='hard'?0.45:rating==='easy'?-0.65:-0.2)));
 const difficultyFactor=1.15-(difficulty-1)*0.055;
 interval*=rating==='hard'?0.8:rating==='easy'?1.2:1;
 interval*=difficultyFactor;
 card.difficulty=difficulty;
 card.interval=Math.min(365,Math.max(10/1440,interval));
 card.ease=ease;card.dueAt=now()+card.interval*DAY;card.lastReviewed=now();
}
function logAnswer(card,rating,correct,points){
 const earned=Math.max(0,Math.min(3,Number(points??(correct?3:0))||0));
 session.points=(Number(session.points)||0)+earned;
 session.maxPoints=(Number(session.maxPoints)||0)+3;
 const elapsed=Math.max(0,now()-Number(session.questionStartedAt||now()));
 data.logs.push({
  id:uid(),cardId:card.id,rating,correct,points:earned,maxPoints:3,
  questionType:activeQuiz?.mode||actualMode(),durationMs:elapsed,reviewedAt:now()
 });
 if(correct===true)session.correct++;else if(correct===false)session.wrong++;
 session.done++;save();
}
function quizReviewControls(){
 if(!quizState)return '';
 if(quizState.pendingAssessment)return '<div class="quiz-self-review"><b>Đang lưu mức đánh giá và cập nhật lịch FSRS…</b></div>';
 if(quizState.assessed){
  const level=window.ReMindStudyUtils.getReviewLevel(quizState.selfRating);
  return '<div class="quiz-self-review done"><b>Đã tự đánh giá: '+esc(level.label)+'</b><span>+'+level.points+'/3 điểm · Đã cập nhật lịch ôn</span></div>';
 }
 return '<div class="quiz-self-review"><b>3. Tự đánh giá mức độ nắm chắc</b><small>Đáp án đã được kiểm tra ở trên. Chọn mức phù hợp với mức độ bạn thực sự hiểu và có thể tự nhắc lại.</small><div class="quiz-rating-actions"><button class="rate again" data-quiz-review="again" '+(quizState.pendingAssessment?'disabled':'')+'>Chưa nhớ<small>0 điểm</small></button><button class="rate hard" data-quiz-review="hard" '+(quizState.pendingAssessment?'disabled':'')+'>Còn khó<small>1 điểm</small></button><button class="rate good" data-quiz-review="good" '+(quizState.pendingAssessment?'disabled':'')+'>Đã nhớ<small>2 điểm</small></button><button class="rate easy" data-quiz-review="easy" '+(quizState.pendingAssessment?'disabled':'')+'>Rất dễ<small>3 điểm</small></button></div></div>';
}
function nextQuestion(){if(session?.pendingReview||quizState?.pendingAssessment)return;session.index++;session.questionStartedAt=now();showAnswer=false;activeQuiz=null;quizState=null;render()}
function chooseQuizAnswer(answer){
 if(quizState)return;
 const card=getCurrentCard(),q=activeQuiz||makeQuiz(card,actualMode());activeQuiz=q;
 let isCorrect=false;
 if(q.mode==='mcq')isCorrect=answer===q.correct;
 else if(q.mode==='tf')isCorrect=answer===q.correct;
 else if(q.mode==='cloze')isCorrect=normalizeAnswer(answer)===normalizeAnswer(q.correct);
 quizState={...q,selected:answer,isCorrect,checked:true};
 render();
}
async function recordQuizAssessment(rating){
 if(!quizState||quizState.assessed||quizState.pendingAssessment)return;
 const card=getCurrentCard();if(!card)return;
 quizState={...quizState,pendingAssessment:true};render();
 const level=window.ReMindStudyUtils.getReviewLevel(rating);
 await scheduleSmart(card,rating);
 logAnswer(card,rating,quizState.isCorrect,level.points);
 quizState={...quizState,pendingAssessment:false,assessed:true,selfRating:rating};
 render();
}
async function recordFlashcardReview(rating){
 if(!showAnswer||session?.pendingReview)return;
 const card=getCurrentCard();if(!card)return;
 session.pendingReview=true;render();
 const level=window.ReMindStudyUtils.getReviewLevel(rating);
 const result=await scheduleSmart(card,rating);
 logAnswer(card,rating,rating!=='again',level.points);
 notify(level.label+' · '+level.points+'/3 điểm · '+result.engine);
 session.pendingReview=false;
 nextQuestion();
}
function normalizeAnswer(s){
 return String(s||'').normalize('NFC').toLocaleLowerCase('vi')
  .replace(/[−–—]/g,'-').replace(/đ/g,'d')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/,/g,'.').replace(/\s+/g,'')
  .replace(/[^a-z0-9+\-./=*]/g,'');
}

function startAgain(){const ids=session.cards,deckIds=session.deckIds||[],mode=session.mode,goalMinutes=Number(session.goalMinutes||0),pomodoroMode=session.pomodoroMode||'off';const startedAt=now();session={cards:ids.slice(),deckIds:deckIds.slice(),mixDecks:deckIds.length>1,index:0,mode,correct:0,wrong:0,done:0,points:0,maxPoints:0,questionStartedAt:startedAt,startedAt,goalMinutes,deadline:goalMinutes?startedAt+goalMinutes*60000:0,pomodoroMode,pomodoroPhase:'work',pomodoroRound:0,phaseDeadline:pomodoroMode!=='off'?startedAt+pomodoroSettings(pomodoroMode).work*60000:0};activeQuiz=null;quizState=null;showAnswer=false;startSessionCountdown();render()}

/* ---------- CRUD, AI creation and persistence ---------- */
function addCard(q,a,deckId,tags,image=null,answerImage=null){
 if(!q.trim()||!a.trim()||!deckId)return;
 data.cards.unshift({id:uid(),deckId,question:q.trim(),answer:a.trim(),tags,image,answerImage,createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});
 save();
}
function deleteCard(id){if(confirm('Xóa flashcard này?')){data.cards=data.cards.filter(c=>c.id!==id);save();render()}}
function exportSharedDeck(deckId){
 const deck=data.decks.find(item=>item.id===deckId);
 if(!deck){notify('Hãy chọn một bộ thẻ để xuất.');return}
 const cards=data.cards.filter(card=>card.deckId===deckId).map(card=>({
  question:card.question,answer:card.answer,tags:Array.isArray(card.tags)?card.tags:[],
  chapter:card.chapter||'',difficulty:card.difficulty||'medium',preferredMode:card.preferredMode||'flashcard',
  choices:Array.isArray(card.choices)?card.choices.slice(0,5):[],
  clozeText:String(card.clozeText||'').slice(0,1200),
  tfStatement:String(card.tfStatement||'').slice(0,1200),
  tfAnswer:['Đúng','Sai'].includes(card.tfAnswer)?card.tfAnswer:'',
  image:card.image||null,answerImage:card.answerImage||null,
  occlusion:card.occlusion?{
   imageData:card.occlusion.imageData||data.occlusionAssets?.[card.occlusion.assetId]||null,
   masks:card.occlusion.masks,maskIndex:card.occlusion.maskIndex
  }:null
 }));
 const pack={schemaVersion:1,type:'remind-deck',license:'UNSPECIFIED',deck:{name:deck.name,subject:deck.subject,icon:deck.icon,description:deck.description},cards};
 const blob=new Blob([JSON.stringify(pack,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=deck.name.replace(/[^a-z0-9-_]+/gi,'-')+'.remind.json';
 link.click();URL.revokeObjectURL(url);
 notify('Đã xuất '+cards.length+' thẻ. Hãy chia sẻ file này nếu bạn có quyền phân phối nội dung.');
}
function importSharedDeckPayload(payload){
 if(!payload||payload.schemaVersion!==1||payload.type!=='remind-deck'||!payload.deck||!Array.isArray(payload.cards))throw new Error('File chia sẻ không đúng định dạng ReMind.');
 if(payload.cards.length>2000)throw new Error('Mỗi file chia sẻ tối đa 2.000 thẻ.');
 const sourceDeck=payload.deck;
 const deckId=uid();
 const subject=SUBJECTS.some(item=>item.name===sourceDeck.subject)?sourceDeck.subject:'Khác';
 const deck={
  id:deckId,name:String(sourceDeck.name||'Bộ thẻ chia sẻ').slice(0,80),
  subject,icon:String(sourceDeck.icon||subjectInfo(subject).icon).slice(0,8),
  color:subjectInfo(subject).ink,description:String(sourceDeck.description||'').slice(0,160),
  settings:{dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false},createdAt:now()
 };
 data.decks.push(deck);
 let imported=0;
 for(const item of payload.cards){
  const question=String(item?.question||'').trim().slice(0,1200),answer=String(item?.answer||'').trim().slice(0,4000);
  if(question.length<2||!answer)continue;
  let occlusion=null;
  if(safeDeckImage(item.occlusion?.imageData)&&Array.isArray(item.occlusion.masks)){
   const assetId='occlusion-'+uid();data.occlusionAssets[assetId]=String(item.occlusion.imageData);
   occlusion={assetId,masks:item.occlusion.masks.slice(0,100).map(mask=>({
    x:Math.max(0,Math.min(1,Number(mask.x)||0)),y:Math.max(0,Math.min(1,Number(mask.y)||0)),
    w:Math.max(0,Math.min(1,Number(mask.w)||0)),h:Math.max(0,Math.min(1,Number(mask.h)||0))
   })),maskIndex:Math.max(0,Number(item.occlusion.maskIndex)||0)};
  }
  data.cards.push({
   id:uid(),deckId,question,answer,tags:(Array.isArray(item.tags)?item.tags:[]).map(tag=>String(tag).slice(0,60)).slice(0,12),
   chapter:String(item.chapter||'').slice(0,100),difficulty:['easy','medium','hard'].includes(item.difficulty)?item.difficulty:'medium',
   preferredMode:['flashcard','mcq','cloze','tf'].includes(item.preferredMode)?item.preferredMode:'flashcard',
   choices:Array.isArray(item.choices)?item.choices.slice(0,5).map(value=>String(value).slice(0,500)) : [],
   clozeText:String(item.clozeText||'').slice(0,1200),
   tfStatement:String(item.tfStatement||'').slice(0,1200),
   tfAnswer:['Đúng','Sai'].includes(item.tfAnswer)?item.tfAnswer:'',
   image:safeDeckImage(item.image)||null,answerImage:safeDeckImage(item.answerImage)||null,
   occlusion,createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0
  });
  imported++;
 }
 if(!imported){data.decks=data.decks.filter(item=>item.id!==deckId);throw new Error('File chia sẻ không có thẻ hợp lệ.')}
 save();return {deckId,deckName:deck.name,count:imported};
}
function importSharedDeckFile(file){
 if(!file)return;
 if(file.size>20*1024*1024){notify('File chia sẻ vượt quá 20 MB.');return}
 const reader=new FileReader();
 reader.onerror=()=>notify('Không đọc được file chia sẻ.');
 reader.onload=()=>{
  try{
   const result=importSharedDeckPayload(JSON.parse(reader.result));
   selectedDeck=result.deckId;render();
   notify('Đã nhập '+result.count+' thẻ từ '+result.deckName+'.');
  }catch(error){notify(error.message||'File chia sẻ không hợp lệ.')}
 };
 reader.readAsText(file,'UTF-8');
}
async function openCommunityModal(){
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.id='community-modal';
 modal.innerHTML='<div class="modal-card large community-modal"><div class="modal-head"><div><div class="eyebrow">REMIND COMMUNITY</div><h2>Kho bộ thẻ công khai</h2><p class="sub">Bộ thẻ được đóng góp và rà soát. Có thể tải về để học offline.</p></div><button class="icon-btn" id="community-close">×</button></div>'+
 '<div class="community-toolbar"><label>Xuất bộ thẻ của bạn<select class="field" id="community-share-deck">'+data.decks.map(deck=>'<option value="'+esc(deck.id)+'">'+esc(deck.name)+'</option>').join('')+'</select></label><div class="community-actions"><button class="secondary-btn" id="community-export">Xuất file chia sẻ</button><button class="secondary-btn" id="community-import-file">Nhập .remind.json</button></div></div>'+
 '<div id="community-content"><div class="empty">Đang tải kho bộ thẻ...</div></div>'+
 '<p class="notice">Nội dung kho cộng đồng được lưu công khai trên GitHub, có bản dự phòng kèm ứng dụng để dùng offline. Hãy kiểm tra đáp án trước khi ôn thi.</p></div>';
 document.body.appendChild(modal);
 const $m=selector=>modal.querySelector(selector);
 const close=()=>modal.remove();
 $m('#community-close').onclick=close;
 modal.addEventListener('click',event=>{if(event.target===modal)close()});
 $m('#community-export').onclick=()=>exportSharedDeck($m('#community-share-deck').value);
 $m('#community-import-file').onclick=()=>$('#community-file').click();
 let catalog;
 try{catalog=await window.remindAPI.getCommunityCatalog()}catch(error){
  $m('#community-content').innerHTML='<div class="empty">Không tải được kho cộng đồng: '+esc(error.message)+'</div>';return;
 }
 const packs=Array.isArray(catalog.decks)?catalog.decks:[];
 $m('#community-content').innerHTML=packs.length?'<div class="community-pack-grid">'+packs.map(pack=>'<article class="community-pack"><div class="community-pack-icon">'+esc(pack.icon||'📚')+'</div><span class="subject-mini">'+esc(pack.subject)+'</span><h3>'+esc(pack.name)+'</h3><p>'+esc(pack.description||'')+'</p><div class="community-pack-meta"><span>'+pack.cards.length+' thẻ</span><span>'+esc(pack.author||'Cộng đồng')+'</span></div><button class="primary-btn" data-community-install="'+esc(pack.id)+'">＋ Thêm vào ReMind</button></article>').join('')+'</div>':'<div class="empty">Kho cộng đồng hiện chưa có bộ thẻ.</div>';
 modal.querySelectorAll('[data-community-install]').forEach(button=>button.onclick=()=>{
  const pack=packs.find(item=>item.id===button.dataset.communityInstall);if(!pack)return;
  const deckId=uid(),subject=SUBJECTS.some(item=>item.name===pack.subject)?pack.subject:'Khác';
  data.decks.push({id:deckId,name:pack.name,subject,icon:pack.icon||subjectInfo(subject).icon,color:subjectInfo(subject).ink,description:pack.description||'',createdAt:now(),settings:{dailyGoal:20,sessionLimit:20,order:'random',mode:'mixed',dueOnly:false,weakOnly:false}});
  pack.cards.forEach(card=>data.cards.push({
   id:uid(),deckId,question:card.question,answer:card.answer||'',tags:card.tags||[],
   chapter:card.chapter||'',difficulty:card.difficulty||'medium',preferredMode:['flashcard','mcq','cloze','tf','tf_multi'].includes(card.preferredMode)?card.preferredMode:'flashcard',
   choices:Array.isArray(card.choices)?card.choices.slice(0,5):[],clozeText:card.clozeText||'',
   tfStatement:card.tfStatement||'',tfAnswer:card.tfAnswer||'',
   statements:Array.isArray(card.statements)?card.statements.slice(0,4):[],
   statementTruth:Array.isArray(card.statementTruth)?card.statementTruth.slice(0,4):[],
   tfTarget:card.tfTarget||'correct',
   createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0
  }));
  save();close();render();notify('Đã thêm bộ thẻ '+pack.name+'.');
 });
}

function flattenAnkiField(value){
 return String(value??'').replace(/\r\n?/g,' ').replace(/\n/g,' <br> ').replace(/\t/g,' ').trim();
}
function exportAnkiTsv(){
 const list=data.cards.filter(card=>selectedDeck==='all'||card.deckId===selectedDeck);
 if(!list.length){notify('Không có thẻ để xuất.');return}
 const lines=['#separator:Tab','#html:true','#columns:Front\tBack\tTags'];
 for(const card of list){
  const front=flattenAnkiField(card.question),back=flattenAnkiField(card.answer);
  const tags=Array.isArray(card.tags)?card.tags.map(tag=>flattenAnkiField(tag).replace(/\s+/g,'_')).filter(Boolean).join(' '):'';
  lines.push([front,back,tags].join('\t'));
 }
 const blob=new Blob(['\uFEFF'+lines.join('\n')],{type:'text/tab-separated-values;charset=utf-8'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='ReMind-Anki-'+new Date().toISOString().slice(0,10)+'.txt';
 link.click();URL.revokeObjectURL(url);
 notify('Đã xuất '+list.length+' thẻ theo định dạng Anki TSV.');
}
function parseAnkiTsv(text){
 const source=String(text||'').replace(/^\uFEFF/,'');
 let delimiter='\t';
 const separator=source.match(/^#separator:(.+)$/im);
 if(separator){
  const name=separator[1].trim().toLowerCase();
  delimiter=name==='tab'?'\t':name==='comma'?',':name==='semicolon'?';':name==='pipe'?'|':'\t';
 }
 const rows=[];
 for(const raw of source.split(/\r?\n/)){
  if(!raw.trim()||raw.trim().startsWith('#'))continue;
  const cells=raw.split(delimiter);
  if(cells.length<2)continue;
  const first=String(cells[0]||'').trim().toLowerCase(),second=String(cells[1]||'').trim().toLowerCase();
  if(['front','câu hỏi','cau hoi','question'].includes(first)&&['back','đáp án','dap an','answer'].includes(second))continue;
  const clean=value=>String(value||'').replace(/<br\s*\/?>/gi,'\n').trim();
  const question=clean(cells[0]),answer=clean(cells[1]);
  if(question.length<2||!answer)continue;
  const tags=String(cells[2]||'').split(/\s+/).filter(Boolean).slice(0,12);
  rows.push({question,answer,tags});
  if(rows.length>=2000)break;
 }
 return rows;
}
function importAnkiTsv(file){
 if(!file)return;
 if(file.size>10*1024*1024){notify('File Anki lớn hơn 10 MB. Hãy chia nhỏ bộ thẻ để nhập.');return}
 const reader=new FileReader();
 reader.onerror=()=>notify('Không đọc được file Anki.');
 reader.onload=()=>{
  try{
   const rows=parseAnkiTsv(reader.result);
   if(!rows.length){notify('Không tìm thấy hai trường Front/Back hoặc Câu hỏi/Đáp án.');return}
   let deckId=selectedDeck!=='all'&&data.decks.some(deck=>deck.id===selectedDeck)?selectedDeck:data.decks[0]?.id;
   if(!deckId){notify('Hãy tạo bộ thẻ trước khi nhập Anki.');return}
   rows.forEach(item=>addCard(item.question,item.answer,deckId,item.tags));
   render();notify('Đã nhập '+rows.length+' thẻ Anki vào '+deckName(deckId)+'.');
  }catch(error){notify('File Anki không hợp lệ: '+error.message)}
 };
 reader.readAsText(file,'UTF-8');
}

function exportData(){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='ReMind-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);
}
function importData(file){
 if(!file)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.cards)||!Array.isArray(d.decks))throw Error();data=Object.assign({},seed,d);data.studyPrefs=Object.assign({},seed.studyPrefs,d.studyPrefs||{});if(typeof data.studyPrefs.selectionConfigured!=='boolean')data.studyPrefs.selectionConfigured=Array.isArray(d.studyPrefs?.selectedDeckIds)&&d.studyPrefs.selectedDeckIds.length>0;save();render();notify('Đã nhập bản sao lưu.')}catch{notify('Tệp sao lưu không hợp lệ.')}};r.readAsText(file);
}
async function makeAI(){
 const text=$('#ai-text').value.trim(),mode=$('#generator-mode').value,subject=$('#ai-subject').value,count=Number($('#ai-count').value);
 const generationOptions={chapterMode:$('#ai-chapter-mode').value,chapterName:$('#ai-chapter-name').value.trim(),difficulty:$('#ai-difficulty').value,cardType:$('#ai-card-type').value};
 const err=$('#ai-error'),btn=$('#generate-ai');err.classList.add('hidden');
 if(text.length<30){err.textContent='Hãy nhập nội dung hoặc chọn tài liệu có ít nhất 30 ký tự.';err.classList.remove('hidden');return}
 btn.disabled=true;btn.textContent=mode==='offline'?'Đang phân tích tài liệu offline...':'AI local đang phân tích...';
 try{
  let result;
  if(mode==='offline'){
   result=await window.remindAPI.generateOffline({text,subject,count,...generationOptions});
   if(!result.cards?.length)throw new Error('Chưa trích được ý phù hợp. Hãy thử file có chữ rõ, tiêu đề, bảng hoặc gạch đầu dòng.');
  }else{
   const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b';
   const status=await window.remindAPI.checkOllama();
   const found=(status.models||[]).some(m=>m.name===model||m.name.startsWith(model+':'));
   if(!found)throw new Error('Chưa tìm thấy model '+model+'. Hãy tải model trước.');
   result=await window.remindAPI.generateWithOllama({text,subject,count,model,...generationOptions});
   if(!result.cards?.length)throw new Error('Model không tạo được thẻ. Hãy thử giảm số lượng hoặc đổi model lớn hơn.');
  }
  draft=result.cards||[];showDraft();notify('Đã tạo '+draft.length+' flashcard. Hãy kiểm tra nguồn trước khi lưu.');
 }catch(e){err.textContent=e.message||'Không thể tạo flashcard.';err.classList.remove('hidden')}
 finally{btn.disabled=false;btn.textContent='✦ Tạo flashcards'}
}
function showDraft(){
 const root=$('#ai-results');
 root.innerHTML=draft.length?'<div class="panel form-panel"><div class="panel-title"><h3>Duyệt flashcards ('+draft.length+')</h3><button class="primary-btn" id="save-ai">✓ Lưu tất cả</button></div>'+draft.map((c,i)=>'<div class="ai-result"><div class="number">'+(i+1)+'</div><div class="fields"><label>Câu hỏi<input class="field" data-q="'+i+'" value="'+esc(c.question)+'"></label><label>Đáp án<textarea class="field" rows="2" data-a="'+i+'">'+esc(c.answer)+'</textarea></label><div class="tag-row"><span>Chương: '+esc(c.chapter||'Chưa phân chương')+'</span><span>Độ khó: '+esc(({easy:'Dễ',medium:'Trung bình',hard:'Khó'})[c.difficulty]||'Trung bình')+'</span><span>Dạng: '+esc(({flashcard:'Flashcard',mcq:'Trắc nghiệm',cloze:'Điền khuyết',tf:'Đúng / Sai'})[c.preferredMode]||'Flashcard')+'</span></div>'+(c.source?'<p class="notice"><b>Nguồn:</b> '+esc(c.source)+'</p>':'')+'</div></div>').join('')+'</div>':'';
 const b=$('#save-ai');
 if(b)b.onclick=()=>{
  const deckId=$('#ai-target-deck').value||data.decks.find(d=>d.subject=== $('#ai-subject').value)?.id||data.decks[0]?.id;
  draft=draft.map((c,i)=>({...c,question:$('[data-q="'+i+'"]').value,answer:$('[data-a="'+i+'"]').value}));
  draft.forEach(c=>{addCard(c.question,c.answer,deckId,c.tags||[]);const saved=data.cards[0];if(saved){saved.chapter=c.chapter||'';saved.difficulty=c.difficulty||'medium';saved.preferredMode=c.preferredMode||'flashcard'}});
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
function render(){
 updateHeader();
 const map={overview,cards:cardsPage,study:renderStudy,ai:aiPage,stats:statsPage,settings:settingsPage};
 $('#content').innerHTML=(map[page]||overview)();
 bindPage();
}
function bindPage(){
 const on=(id,event,fn)=>{const el=document.getElementById(id);if(el)el.addEventListener(event,fn)};
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 document.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>{activeSubject=b.dataset.subject===activeSubject?'Tất cả':b.dataset.subject;render()});
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{data.studyPrefs.mode=b.dataset.mode;save();render()});
 document.querySelectorAll('[data-edit-deck]').forEach(b=>b.onclick=e=>{e.stopPropagation();openDeckModal(b.dataset.editDeck)});
 document.querySelectorAll('[data-use-deck]').forEach(b=>b.onclick=()=>{data.studyPrefs.selectedDeckIds=[b.dataset.useDeck];data.studyPrefs.selectionConfigured=true;save();startSession(b.dataset.useDeck)});
 document.querySelectorAll('[data-action="add-deck"]').forEach(b=>b.onclick=()=>openDeckModal(null));

 if(page==='overview'){
  on('select-all-decks','click',()=>{data.studyPrefs.selectedDeckIds=data.decks.map(d=>d.id);data.studyPrefs.selectionConfigured=true;save();render()});
  on('clear-selected-decks','click',()=>{data.studyPrefs.selectedDeckIds=[];data.studyPrefs.selectionConfigured=true;save();render()});
  document.querySelectorAll('[data-session-deck]').forEach(box=>box.onchange=()=>{
   const checked=[...document.querySelectorAll('[data-session-deck]:checked')].map(x=>x.dataset.sessionDeck);
   data.studyPrefs.selectedDeckIds=checked;data.studyPrefs.selectionConfigured=true;save();
   const summary=$('#selected-deck-summary');if(summary){const total=data.cards.filter(card=>checked.includes(card.deckId)).length;summary.textContent=checked.length+' bộ đã chọn · '+total+' thẻ · '+(checked.length>1?'Sẽ trộn chung trong một phiên':'Có thể chọn thêm bộ khác')}
  });
  on('pref-mode','change',e=>{data.studyPrefs.mode=e.target.value;save();render()});
  on('pref-count','change',e=>{data.studyPrefs.questionCount=Number(e.target.value);save()});
  on('pref-order','change',e=>{data.studyPrefs.order=e.target.value;save()});
  on('pref-due','change',e=>{data.studyPrefs.dueOnly=e.target.checked;save()});
  on('pref-goal-count','change',e=>{data.studyPrefs.goalCount=Number(e.target.value);save()});
  on('pref-goal-minutes','change',e=>{data.studyPrefs.goalMinutes=Number(e.target.value);save()});
  on('pref-pomodoro','change',e=>{data.studyPrefs.pomodoroMode=e.target.value;save()});
  on('pref-weak-only','change',e=>{data.studyPrefs.weakOnly=e.target.checked;save()});
  on('start-session','click',()=>startSession());
  on('merge-selected','click',()=>{page='overview';$('#content').scrollIntoView({behavior:'smooth'});notify('Đánh dấu các bộ thẻ muốn trộn trong danh sách bên dưới rồi bắt đầu ôn tập.')});
 }
 if(page==='cards'){
  on('new-card','click',()=>openCardModal(null));on('new-occlusion','click',openOcclusionModal);on('new-deck','click',()=>openDeckModal(null));
  on('community-browser','click',openCommunityModal);on('community-file','change',event=>importSharedDeckFile(event.target.files[0]));
  on('anki-export','click',exportAnkiTsv);on('anki-import','click',()=>$('#anki-file').click());on('anki-file','change',event=>importAnkiTsv(event.target.files[0]));
  on('card-filter','change',e=>{selectedDeck=e.target.value;render()});
  on('card-search','input',e=>{search=e.target.value;const pos=e.target.selectionStart;const list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&(c.question+' '+c.answer+' '+c.tags.join(' ')).toLowerCase().includes(search.toLowerCase()));const holder=$('.card-list-v2');holder.innerHTML=list.map(c=>'<article class="flash-row"><div class="flash-row-image">'+(cardThumbnailSource(c)?'<img src="'+cardThumbnailSource(c)+'">':'<span>▤</span>')+'</div><div class="flash-row-body"><h3>'+esc(c.question)+'</h3><p>'+esc(c.answer)+'</p></div><div><button class="icon-btn" data-edit-card="'+c.id+'">✎</button><button class="icon-btn" data-delete-card="'+c.id+'">×</button></div></article>').join('');holder.querySelectorAll('[data-edit-card]').forEach(b=>b.onclick=()=>openCardModal(b.dataset.editCard));holder.querySelectorAll('[data-delete-card]').forEach(b=>b.onclick=()=>deleteCard(b.dataset.deleteCard));e.target.focus();e.target.setSelectionRange(pos,pos)});
  document.querySelectorAll('[data-edit-card]').forEach(b=>b.onclick=()=>openCardModal(b.dataset.editCard));
  document.querySelectorAll('[data-delete-card]').forEach(b=>b.onclick=()=>deleteCard(b.dataset.deleteCard));
  document.querySelectorAll('[data-study-card]').forEach(b=>b.onclick=()=>{data.studyPrefs.selectedDeckIds=[data.cards.find(c=>c.id===b.dataset.studyCard)?.deckId].filter(Boolean);save();const c=data.cards.find(c=>c.id===b.dataset.studyCard);if(c)c.dueAt=now();startSession(c?.deckId)});
 }
 if(page==='study'){
  on('flip-card','click',()=>{showAnswer=!showAnswer;render()});
  on('end-session','click',()=>{if(!session.pendingReview&&!quizState?.pendingAssessment){session.index=session.cards.length;render()}});
  on('skip-question','click',()=>{if(session&&!session.pendingReview&&!quizState?.pendingAssessment){session.done++;session.maxPoints=(Number(session.maxPoints)||0)+3;nextQuestion()}});
  on('next-question','click',()=>{if(quizState?.assessed)nextQuestion()});
  document.querySelectorAll('[data-quiz-review]').forEach(b=>b.onclick=()=>recordQuizAssessment(b.dataset.quizReview));
  on('repeat-session','click',startAgain);
  on('shuffle-remaining','click',()=>{const rest=shuffle(session.cards.slice(session.index+1));session.cards=[...session.cards.slice(0,session.index+1),...rest];notify('Đã trộn các câu còn lại.')});
  document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>recordFlashcardReview(b.dataset.review));
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>chooseQuizAnswer(qChoiceValue(b.dataset.choice)));
  document.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>chooseQuizAnswer(b.dataset.tf));
  on('check-cloze','click',()=>chooseQuizAnswer($('#cloze-answer').value));
  on('cloze-answer','keydown',e=>{if(e.key==='Enter')chooseQuizAnswer(e.target.value)});
 }
 if(page==='ai'){
  on('parse-quick-lines','click',parseQuickLines);
  on('manual-add-card','click',()=>openCardModal(null));
  on('choose-file','click',async()=>{
   try{
    const f=await window.remindAPI.selectDocument();
    if(f){
     $('#ai-text').value=f.text||'';
     $('#file-name').textContent=f.name+(f.excelImported?' · '+f.cards.length+' cặp Hỏi – Đáp từ Excel':(f.ocrUsed?' · Đã OCR':'')+(f.ocrPages?' · OCR '+f.ocrPages+' trang':'')+(f.truncated?' · Đã giới hạn nội dung':''));
     if(f.excelImported&&Array.isArray(f.cards)){
      $('#generator-mode').value='offline';
      $('#ollama-box').classList.add('hidden');
      $('#offline-info').classList.remove('hidden');
      draft=f.cards;
      showDraft();
      notify('Đã đọc '+draft.length+' cặp Hỏi – Đáp từ hai cột đầu Excel. Hãy kiểm tra rồi lưu vào bộ thẻ.');
     }else{
      notify(f.ocrUsed?'Đã đọc tài liệu bằng OCR.':'Đã đọc tài liệu.');
     }
    }
   }catch(e){$('#ai-error').textContent=e.message;$('#ai-error').classList.remove('hidden')}
  });
  on('generator-mode','change',e=>{const local=e.target.value==='ollama';$('#ollama-box').classList.toggle('hidden',!local);$('#offline-info').classList.toggle('hidden',local);if(local)checkOllamaUI()});
  on('check-ollama','click',checkOllamaUI);on('download-ollama','click',downloadOllamaUI);on('generate-ai','click',makeAI);
  if(window.remindAPI.onOllamaProgress)window.remindAPI.onOllamaProgress(updateOllamaProgress);
  if(window.remindAPI.onOcrProgress)window.remindAPI.onOcrProgress(updateOcrProgress);
 }
 if(page==='settings'){
  on('toggle-theme','click',()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()});
  on('daily-goal','change',e=>{data.dailyGoal=Number(e.target.value);save()});
  on('export','click',exportData);on('import-btn','click',()=>$('#import-file').click());on('import-file','change',e=>importData(e.target.files[0]));
 }
}
function qChoiceValue(index){
 const c=getCurrentCard(),q=activeQuiz||makeQuiz(c,'mcq');activeQuiz=q;return q.choices[Number(index)];
}
function startOcrNoop(){}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
$('#theme-toggle').onclick=()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()};
$('#quick-ai').onclick=()=>go('ai');
$('#mobile-menu').onclick=()=>$('#sidebar').classList.toggle('open');
render();
})();