(() => {
'use strict';
const KEY='remind-desktop-data-v1',DAY=86400000;
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const now=()=>Date.now();
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const seed={decks:[{id:'chem',name:'Hóa học 12',color:'#239b78'},{id:'math',name:'Toán TSA',color:'#687bdd'},{id:'phy',name:'Vật lý 12',color:'#df994b'}],cards:[
{id:'c1',deckId:'chem',question:'Số oxi hóa của oxygen trong hầu hết hợp chất là bao nhiêu?',answer:'Thông thường là −2. Ngoại lệ: peroxide (−1), OF₂ (+2), đơn chất O₂ (0).',tags:['số oxi hóa'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0},
{id:'c2',deckId:'chem',question:'Chất khử là chất như thế nào?',answer:'Chất nhường electron, làm tăng số oxi hóa của chính nó.',tags:['oxi hóa khử'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0},
{id:'c3',deckId:'math',question:'Đạo hàm của y = xⁿ là gì?',answer:"y' = n·xⁿ⁻¹ (trên miền xác định phù hợp).",tags:['đạo hàm'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0},
{id:'c4',deckId:'phy',question:'Công thức tính công suất điện?',answer:'P = U·I = I²R = U²/R.',tags:['điện học'],createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0}
],logs:[],dailyGoal:20,theme:'light',reminderEnabled:false,reminderTime:'19:30'};
let data;try{data=JSON.parse(localStorage.getItem(KEY))||seed}catch{data=seed}
let page='overview',studyIndex=0,showAnswer=false,selectedDeck='all',search='',draft=[],toastTimer=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const notify=msg=>{const t=$('#toast');t.textContent=msg;t.classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.add('hidden'),2500)};
const due=()=>data.cards.filter(c=>c.dueAt<=now()).sort((a,b)=>a.dueAt-b.dueAt);
const today=()=>data.logs.filter(l=>l.reviewedAt>=dayStart());
const deckName=id=>data.decks.find(d=>d.id===id)?.name||'Bộ thẻ';
const streak=()=>{let n=0,d=new Date(),days=new Set(data.logs.map(x=>new Date(x.reviewedAt).toDateString()));while(days.has(d.toDateString())){n++;d.setDate(d.getDate()-1)}return n};
const accuracy=()=>today().length?Math.round(today().filter(x=>x.rating!=='again').length/today().length*100):0;
function header(){const names={overview:'Tổng quan',study:'Ôn tập',cards:'Flashcards',ai:'AI tạo thẻ',stats:'Thống kê',settings:'Cài đặt'};$('#page-title').textContent=names[page];$('#date-label').textContent=new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}).toUpperCase();$('#due-count').textContent=due().length;$('#streak-count').textContent=streak()+' ngày liên tiếp';$('#theme-toggle').textContent=data.theme==='dark'?'☀':'☾';document.documentElement.classList.toggle('dark',data.theme==='dark');document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page))}
function go(p){page=p;showAnswer=false;$('#sidebar').classList.remove('open');render()}
function statCards(){return '<div class="stats-grid"><div class="stat"><div class="stat-icon">▤</div><label>Tổng flashcard</label><strong>'+data.cards.length+'</strong><small>'+data.decks.length+' bộ thẻ</small></div><div class="stat"><div class="stat-icon">◷</div><label>Đến hạn ôn tập</label><strong>'+due().length+'</strong><small>Thẻ cần ôn ngay</small></div><div class="stat"><div class="stat-icon">◎</div><label>Độ chính xác hôm nay</label><strong>'+accuracy()+'%</strong><small>'+today().length+' lượt đánh giá</small></div><div class="stat"><div class="stat-icon">🎓</div><label>Đã học vững</label><strong>'+data.cards.filter(c=>c.reps>=2).length+'</strong><small>Đã ôn ít nhất 2 lần</small></div></div>'}
function chart(){let a=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-(6-i));d.setHours(0,0,0,0);return{day:d.toLocaleDateString('vi-VN',{weekday:'short'}),v:data.logs.filter(l=>l.reviewedAt>=d.getTime()&&l.reviewedAt<d.getTime()+DAY).length}}),max=Math.max(1,...a.map(x=>x.v));return '<div class="bars">'+a.map(x=>'<div class="barwrap"><div class="bar" title="'+x.v+' lượt" style="height:'+Math.max(3,x.v/max*100)+'%"></div><small>'+x.day+'</small></div>').join('')+'</div>'}
function overview(){let p=Math.min(100,Math.round(today().length/data.dailyGoal*100));return '<section class="welcome"><div><div class="eyebrow" style="color:#9ed8c3">YOUR LEARNING JOURNEY</div><h2>Hôm nay bạn muốn chinh phục điều gì?</h2><p>Học ít hơn nhưng nhớ lâu hơn. ReMind sẽ giúp bạn chọn đúng thứ cần ôn.</p></div><div class="brain">🧠</div></section>'+statCards()+'<section class="overview-grid"><div class="panel"><h3>Mục tiêu hôm nay</h3><p class="sub">Tiến độ ôn tập của bạn</p><div class="goal-number">'+today().length+'<span> / '+data.dailyGoal+' lượt</span></div><div class="track"><div class="fill" style="width:'+p+'%"></div></div><div class="goal-foot"><span>'+Math.max(0,data.dailyGoal-today().length)+' lượt nữa để hoàn thành</span><b>'+p+'%</b></div><button class="primary-btn" style="width:100%" data-go="study">Bắt đầu ôn tập →</button></div><div class="panel"><h3>Hoạt động học tập</h3><p class="sub">Số lượt ôn trong 7 ngày gần nhất</p>'+chart()+'</div></section><div class="section-head"><div><h3>Bộ thẻ của bạn</h3><p>Tiếp tục hành trình chinh phục kiến thức</p></div><button class="text-btn" data-go="cards">Xem tất cả →</button></div><div class="deck-grid">'+data.decks.map(d=>'<button class="deck-card" data-deck="'+d.id+'"><div class="deck-ico">▤</div><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' flashcards</small><div class="due">'+data.cards.filter(c=>c.deckId===d.id&&c.dueAt<=now()).length+' thẻ đến hạn</div></button>').join('')+'<button class="deck-card" data-go="cards"><div class="deck-ico">＋</div><b>Tạo bộ thẻ mới</b><small>Sắp xếp kiến thức theo chủ đề</small></button></div><div class="tip"><div>✦</div><div><b>Mẹo học tập hôm nay</b><p>Hãy tự nhớ câu trả lời trước khi lật thẻ. Chủ động truy hồi giúp kiến thức được củng cố tốt hơn.</p></div></div>'}
function study(){let list=due().length?due():data.cards,c=list.length?list[studyIndex%list.length]:null;if(!c)return '<div class="empty"><h3>Chưa có flashcard</h3><p>Tạo thẻ đầu tiên để bắt đầu học.</p><button class="primary-btn" data-go="cards">Tạo flashcard</button></div>';return '<div class="page-head"><div><div class="eyebrow" style="color:var(--green)">FOCUS MODE</div><h2>Thời gian để ghi nhớ</h2><p>'+due().length+' thẻ đang đến hạn ôn tập</p></div><span class="pill">🔥 '+today().length+' lượt hôm nay</span></div><div class="study-grid"><div><div class="study-meta"><span>THẺ '+(studyIndex%list.length+1)+' / '+list.length+'</span><span>'+esc(deckName(c.deckId))+'</span></div><div class="flashcard"><div class="flash-top"><span class="card-label">'+(showAnswer?'ĐÁP ÁN':'CÂU HỎI')+'</span><span class="meta">#'+c.id.slice(0,5)+'</span></div><div class="flash-body"><div class="flash-symbol">'+(showAnswer?'✓':'🧠')+'</div><h2>'+esc(showAnswer?c.answer:c.question)+'</h2></div><div class="flash-foot"><span>'+(showAnswer?'Hãy đánh giá mức độ ghi nhớ':'Hãy tự trả lời trước khi xem đáp án')+'</span><button class="primary-btn" id="flip">'+(showAnswer?'Quay lại câu hỏi':'Hiện đáp án')+' ↻</button></div></div>'+(showAnswer?'<div class="rating-grid"><button class="rate again" data-rate="again">Again<small>10 phút</small></button><button class="rate hard" data-rate="hard">Hard<small>1 ngày</small></button><button class="rate good" data-rate="good">Good<small>3 ngày</small></button><button class="rate easy" data-rate="easy">Easy<small>4 ngày</small></button></div>':'')+'<div class="controls"><button class="secondary-btn" id="previous">← Thẻ trước</button><button class="secondary-btn" id="skip">Bỏ qua →</button></div></div><aside><div class="panel guide"><h3>Hướng dẫn đánh giá</h3><div class="guide-row"><i class="dot" style="background:#d15d5d"></i><div><b>Again</b><small>Không nhớ hoặc trả lời sai</small></div></div><div class="guide-row"><i class="dot" style="background:#d59a49"></i><div><b>Hard</b><small>Nhớ nhưng mất nhiều thời gian</small></div></div><div class="guide-row"><i class="dot" style="background:#269875"></i><div><b>Good</b><small>Nhớ đúng với nỗ lực bình thường</small></div></div><div class="guide-row"><i class="dot" style="background:#668bd1"></i><div><b>Easy</b><small>Nhớ ngay lập tức</small></div></div></div></aside></div>'}
function cards(){let list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&((c.question+' '+c.answer+' '+c.tags.join(' ')).toLowerCase().includes(search.toLowerCase())));return '<div class="page-head"><div><div class="eyebrow" style="color:var(--green)">YOUR LIBRARY</div><h2>Thư viện flashcards</h2><p>Quản lý kiến thức theo môn học và chủ đề.</p></div><button class="primary-btn" id="jump-add">＋ Thêm flashcard</button></div><div class="toolbar"><input class="field search" id="search" placeholder="Tìm kiếm câu hỏi, đáp án..." value="'+esc(search)+'"><select id="deck-filter"><option value="all">Tất cả bộ thẻ</option>'+data.decks.map(d=>'<option value="'+d.id+'" '+(selectedDeck===d.id?'selected':'')+'>'+esc(d.name)+'</option>').join('')+'</select></div><div class="card-list">'+(list.map(c=>'<div class="card-row"><div><div class="meta">'+esc(deckName(c.deckId))+' · '+c.reps+' lần ôn</div><h3>'+esc(c.question)+'</h3><p>'+esc(c.answer)+'</p><div class="meta" style="margin-top:7px">'+c.tags.map(esc).join(' · ')+'</div></div><div><button class="icon-btn" data-study="'+c.id+'">▶</button><button class="icon-btn" data-delete="'+c.id+'">×</button></div></div>').join('')||'<div class="empty">Không tìm thấy flashcard.</div>')+'</div><div class="panel form-panel" id="add-form"><h3>Tạo flashcard thủ công</h3><form id="add-card"><div class="form-grid"><label>Bộ thẻ<select id="card-deck">'+data.decks.map(d=>'<option value="'+d.id+'">'+esc(d.name)+'</option>').join('')+'</select></label><label>Thẻ / chủ đề<input id="card-tags" placeholder="Ví dụ: este, phản ứng"></label></div><label>Câu hỏi<textarea id="card-q" required rows="2" placeholder="Nhập câu hỏi..."></textarea></label><label>Đáp án<textarea id="card-a" required rows="2" placeholder="Nhập đáp án..."></textarea></label><button class="primary-btn">＋ Lưu flashcard</button></form></div><div class="panel form-panel"><h3>Quản lý bộ thẻ</h3><div class="create-deck"><input class="field" id="deck-name" placeholder="Tên bộ thẻ mới..."><button class="secondary-btn" id="create-deck">＋ Tạo bộ thẻ</button></div><div class="deck-manage">'+data.decks.map(d=>'<div><i class="dot" style="background:'+d.color+'"></i><b>'+esc(d.name)+'</b><small>'+data.cards.filter(c=>c.deckId===d.id).length+' thẻ</small><button class="icon-btn" data-delete-deck="'+d.id+'">×</button></div>').join('')+'</div></div>'}

async function checkOllamaUI(){
  const status=$('#ollama-status'),err=$('#ai-error');
  status.textContent='Đang kiểm tra...';status.className='status-pill';
  try{
    const result=await window.remindAPI.checkOllama();
    const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b';
    const found=(result.models||[]).some(m=>m.name===model||m.name.startsWith(model+':'));
    status.textContent=found?'Đã kết nối · Có model':'Đã kết nối · Chưa có model';
    status.className='status-pill '+(found?'good':'warn');
    if(!found) notify('Ollama đang chạy nhưng chưa có model '+model+'.');
    else notify('Ollama sẵn sàng sử dụng.');
  }catch(e){
    status.textContent='Chưa kết nối';status.className='status-pill bad';
    err.textContent=e.message||'Không kết nối được Ollama.';err.classList.remove('hidden');
  }
}
async function downloadOllamaUI(){
  const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b',err=$('#ai-error'),btn=$('#download-ollama');
  err.classList.add('hidden');
  $('#ollama-progress-wrap').classList.remove('hidden');
  btn.disabled=true;btn.textContent='Đang tải...';
  try{
    await window.remindAPI.pullOllamaModel(model);
    $('#ollama-progress-text').textContent='Đã tải model xong';
    $('#ollama-progress-percent').textContent='100%';
    $('#ollama-progress-bar').style.width='100%';
    await checkOllamaUI();
    notify('Đã tải model '+model+' về máy.');
  }catch(e){err.textContent=e.message||'Không tải được model.';err.classList.remove('hidden')}
  finally{btn.disabled=false;btn.textContent='↓ Tải model về máy'}
}
function updateOllamaProgress(p){
  const wrap=$('#ollama-progress-wrap');
  if(!wrap)return;
  wrap.classList.remove('hidden');
  const pct=p.total>0?Math.min(100,Math.round(p.completed/p.total*100)):(p.done?100:0);
  $('#ollama-progress-text').textContent=p.status||'Đang tải model...';
  $('#ollama-progress-percent').textContent=p.total>0?pct+'%':'...';
  $('#ollama-progress-bar').style.width=p.total>0?pct+'%':(p.done?'100%':'8%');
}

function ai(){return '<div class="page-head"><div><div class="eyebrow" style="color:var(--green)">LOCAL FLASHCARD GENERATOR</div><h2>Tạo flashcards tự động</h2><p>Không cần ChatGPT API. Chọn chế độ miễn phí chạy offline hoặc AI mã nguồn mở chạy trên máy.</p></div><span class="pill">Không bắt buộc API Key</span></div><div class="ai-grid"><div class="panel ai-panel"><div class="ai-hero"><div>✦</div><div><strong>ReMind Auto Flashcards</strong><p>Đọc tài liệu PDF / DOCX / TXT và tự tạo câu hỏi – đáp án để bạn duyệt trước khi lưu.</p></div></div><div class="form-grid"><label>Môn học<select id="ai-subject"><option>Hóa học 12</option><option>Toán TSA</option><option>Vật lý 12</option><option>Ngữ văn</option><option>Tiếng Anh</option><option>Kiến thức chung</option></select></label><label>Số lượng thẻ<select id="ai-count"><option>5</option><option selected>10</option><option>15</option><option>20</option><option>30</option></select></label></div><label>Phương pháp tạo thẻ<select id="generator-mode"><option value="offline" selected>Tự động miễn phí – chạy offline, không cần AI</option><option value="ollama">AI mã nguồn mở – Ollama chạy trên máy</option></select></label><div class="mode-info" id="offline-info"><b>Chế độ offline</b><p>Không cần cài thêm phần mềm, không Internet, không API Key. ReMind nhận diện định nghĩa, tính chất, thành phần, ứng dụng, phương trình và tạo thẻ điền khuyết dựa trực tiếp trên câu chữ tài liệu. Kết quả cần được bạn kiểm tra.</p></div><div class="ollama-box hidden" id="ollama-box"><div class="ollama-head"><div><b>AI cục bộ với Ollama</b><p>Model chạy trên máy tính của bạn; nội dung tài liệu không gửi lên dịch vụ đám mây.</p></div><span class="status-pill" id="ollama-status">Chưa kiểm tra</span></div><label>Model Ollama<input class="field" id="ollama-model" value="qwen2.5:1.5b" placeholder="qwen2.5:1.5b"></label><div class="ollama-buttons"><button class="secondary-btn" id="check-ollama">↻ Kiểm tra Ollama</button><button class="secondary-btn" id="download-ollama">↓ Tải model về máy</button></div><div class="progress-wrap hidden" id="ollama-progress-wrap"><div class="progress-label"><span id="ollama-progress-text">Đang tải model...</span><span id="ollama-progress-percent">0%</span></div><div class="track"><div class="fill" id="ollama-progress-bar" style="width:0%"></div></div></div><p class="notice">Cần cài Ollama một lần từ <a href="https://ollama.com/download/windows" target="_blank" rel="noreferrer">trang tải Ollama chính thức</a>. Model mặc định khoảng 1 GB; dung lượng tải thực tế hiển thị trong Ollama.</p></div><label>Nội dung tài liệu</label><textarea id="ai-text" class="ai-text" placeholder="Dán nội dung bài học hoặc ghi chú vào đây..."></textarea><label>Tải tài liệu từ máy tính</label><button class="secondary-btn" id="choose-file">📎 Chọn PDF / DOCX / TXT / MD / CSV</button><p class="notice" id="file-name">Chưa chọn tài liệu</p><div class="error hidden" id="ai-error"></div><button class="primary-btn" style="width:100%" id="generate-ai">✦ Tự động tạo flashcards</button><p class="notice">Thẻ được đưa ra màn hình duyệt trước khi lưu. Không tự động nhập thẻ chưa kiểm tra vào bộ học.</p></div><aside><div class="panel guide"><h3>Hai cách tạo thẻ</h3><div class="guide-row"><div><b>① Offline – miễn phí</b><small>Tạo thẻ theo mẫu ngôn ngữ và cấu trúc kiến thức trong văn bản. Không phải mô hình AI, nhưng chạy được ngay.</small></div></div><div class="guide-row"><div><b>② Ollama – AI local</b><small>Dùng mô hình mở như Qwen chạy trên PC. Cần tải model và máy đủ RAM.</small></div></div><div class="guide-row"><div><b>③ Duyệt và lưu</b><small>Đọc lại câu hỏi, đáp án và đoạn nguồn rồi mới lưu vào bộ thẻ.</small></div></div></div><div class="panel guide"><h3>Lưu ý về tài liệu</h3><p class="sub">PDF có lớp văn bản và DOCX được hỗ trợ. PDF scan chỉ chứa ảnh cần OCR riêng; bản này sẽ báo khi không trích xuất được chữ.</p></div></aside></div><div id="ai-results"></div>'}

function stats(){return '<div class="page-head"><div><div class="eyebrow" style="color:var(--green)">LEARNING INSIGHTS</div><h2>Phân tích tiến độ</h2><p>Nhìn lại quá trình học để biết mình tiến bộ thế nào.</p></div></div>'+statCards()+'<div class="panel"><h3>Hoạt động 7 ngày</h3><p class="sub">Lượt ôn tập theo ngày</p>'+chart()+'</div><div class="panel form-panel"><h3>Tiến độ theo bộ thẻ</h3>'+data.decks.map(d=>{let n=data.cards.filter(c=>c.deckId===d.id).length,k=data.cards.filter(c=>c.deckId===d.id&&c.reps>=2).length;return '<div style="margin-top:18px"><div class="meta" style="justify-content:space-between"><b>'+esc(d.name)+'</b><span>'+k+'/'+n+' thẻ đã học vững</span></div><div class="track" style="margin-top:8px"><div class="fill" style="width:'+(n?k/n*100:0)+'%"></div></div></div>'}).join('')+'</div>'}
function settings(){return '<div class="page-head"><div><div class="eyebrow" style="color:var(--green)">PREFERENCES</div><h2>Cài đặt ReMind</h2><p>Tùy chỉnh trải nghiệm học tập.</p></div></div><div class="settings"><div class="panel form-panel" style="margin:0"><h3>Trải nghiệm</h3><div class="setting"><div class="copy"><b>Giao diện tối</b><small>Giảm độ sáng khi học buổi tối</small></div><button class="secondary-btn" id="toggle-theme">'+(data.theme==='dark'?'Đang bật':'Đang tắt')+'</button></div><div class="setting"><div class="copy"><b>Mục tiêu ôn tập mỗi ngày</b><small>Số lượt đánh giá flashcard</small></div><select id="daily-goal">'+[10,15,20,30,40,50,75,100].map(n=>'<option '+(data.dailyGoal===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="setting"><div class="copy"><b>Nhắc nhở (khi ứng dụng đang mở)</b><small>Hiện thông báo trình duyệt trong ứng dụng</small></div><button class="secondary-btn" id="toggle-reminder">'+(data.reminderEnabled?'Đang bật':'Đang tắt')+'</button></div><div class="setting"><div class="copy"><b>Giờ nhắc nhở</b><small>Khung giờ muốn được nhắc</small></div><input type="time" class="field" id="reminder-time" value="'+data.reminderTime+'"></div></div><div class="panel form-panel" style="margin:0"><h3>Dữ liệu & sao lưu</h3><p class="sub">Dữ liệu lưu cục bộ trên PC.</p><div class="data-actions"><button class="secondary-btn" id="export">↓ Xuất bản sao lưu</button><button class="secondary-btn" id="import-btn">↑ Nhập bản sao lưu</button><input id="import-file" type="file" accept=".json" class="hidden"></div><p class="notice">'+data.decks.length+' bộ thẻ · '+data.cards.length+' flashcards · '+data.logs.length+' lượt ôn tập</p></div><div class="panel form-panel" style="margin:0"><h3>Về ReMind</h3><p class="notice">ReMind Desktop 1.0 · Ứng dụng Electron độc lập. Dữ liệu lưu trên máy tính của bạn.</p><button class="danger-btn" id="reset">Xóa toàn bộ dữ liệu</button></div></div>'}
function render(){header();const map={overview,study,cards,ai,stats,settings};$('#content').innerHTML=map[page]();bind()}
function addCard(q,a,d,t){if(!q.trim()||!a.trim()||!d)return;data.cards.unshift({id:uid(),deckId:d,question:q.trim(),answer:a.trim(),tags:t,createdAt:now(),dueAt:now(),interval:0,ease:2.5,reps:0,lapses:0});save()}
function schedule(c,r){let i=c.interval,e=c.ease;if(r==='again'){i=10/1440;c.reps=0;c.lapses++;e=Math.max(1.3,e-.2)}else if(r==='hard'){i=Math.max(1,i===0?1:i*1.2);e=Math.max(1.3,e-.15);c.reps++}else if(r==='good'){i=i===0?1:i===1?3:i*e;c.reps++}else{i=i===0?4:i===1?5:i*e*1.3;e=Math.min(3,e+.15);c.reps++}c.interval=Math.min(365,Math.max(10/1440,i));c.ease=e;c.dueAt=now()+i*DAY;c.lastReviewed=now()}
function rate(r){let list=due().length?due():data.cards,c=list[studyIndex%list.length];if(!c)return;schedule(c,r);data.logs.push({id:uid(),cardId:c.id,rating:r,reviewedAt:now()});save();studyIndex++;showAnswer=false;render()}
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ReMind-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url)}
function importData(file){if(!file)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!Array.isArray(d.cards)||!Array.isArray(d.decks))throw Error();data=d;save();render();notify('Đã nhập bản sao lưu.')}catch{notify('Tệp sao lưu không hợp lệ.')}};r.readAsText(file)}
async function makeAI(){
  const text=$('#ai-text').value.trim(),mode=$('#generator-mode').value,subject=$('#ai-subject').value,count=Number($('#ai-count').value);
  const err=$('#ai-error'),btn=$('#generate-ai');
  err.classList.add('hidden');
  if(text.length<30){err.textContent='Hãy nhập nội dung hoặc chọn tài liệu có ít nhất 30 ký tự.';err.classList.remove('hidden');return}
  btn.disabled=true;btn.textContent=mode==='offline'?'Đang tạo thẻ offline...':'AI local đang phân tích...';
  try{
    let result;
    if(mode==='offline'){
      result=await window.remindAPI.generateOffline({text,subject,count});
      if(!result.cards?.length) throw new Error('Chưa tìm thấy câu có cấu trúc rõ để tạo thẻ. Hãy thử tài liệu có tiêu đề, định nghĩa, tính chất, gạch đầu dòng hoặc công thức.');
    }else{
      const model=$('#ollama-model').value.trim()||'qwen2.5:1.5b';
      const status=await window.remindAPI.checkOllama();
      const found=(status.models||[]).some(m=>m.name===model||m.name.startsWith(model+':'));
      if(!found) throw new Error('Chưa tìm thấy model '+model+'. Hãy bấm “Tải model về máy” trước.');
      result=await window.remindAPI.generateWithOllama({text,subject,count,model});
      if(!result.cards?.length) throw new Error('Model không tạo được thẻ. Thử giảm số lượng hoặc chọn model lớn hơn.');
    }
    draft=result.cards||[];
    showDraft();
    notify(mode==='offline'?'Đã tạo '+draft.length+' thẻ bằng bộ máy offline.':'Đã tạo '+draft.length+' thẻ bằng AI Ollama local.');
  }catch(e){err.textContent=e.message||'Không thể tạo flashcard.';err.classList.remove('hidden')}
  finally{btn.disabled=false;btn.textContent='✦ Tự động tạo flashcards'}
}

function showDraft(){
  let root=$('#ai-results');
  root.innerHTML=draft.length?'<div class="panel form-panel"><div style="display:flex;justify-content:space-between;align-items:center"><div><h3>Duyệt flashcards ('+draft.length+')</h3><p class="sub">Kiểm tra đáp án và đoạn nguồn trước khi lưu.</p></div><button class="primary-btn" id="save-ai">✓ Lưu tất cả</button></div>'+draft.map((c,i)=>'<div class="ai-result"><div class="number">'+(i+1)+'</div><div class="fields"><label>Câu hỏi<input class="field" data-q="'+i+'" value="'+esc(c.question)+'"></label><label>Đáp án<textarea class="field" rows="2" data-a="'+i+'">'+esc(c.answer)+'</textarea></label>'+(c.source?'<p class="notice"><b>Nguồn:</b> '+esc(c.source)+'</p>':'')+'</div></div>').join('')+'</div>':'';
  const b=$('#save-ai');
  if(b)b.onclick=()=>{
    let deck=data.decks.find(d=>d.name===$('#ai-subject').value)||data.decks[0];
    draft=draft.map((c,i)=>({...c,question:$('[data-q="'+i+'"]').value,answer:$('[data-a="'+i+'"]').value}));
    draft.forEach(c=>addCard(c.question,c.answer,deck.id,c.tags||[]));
    notify('Đã lưu '+draft.length+' flashcard.');
    draft=[];go('cards')
  }
}

function bind(){const on=(id,ev,fn)=>{let e=document.getElementById(id);if(e)e.addEventListener(ev,fn)};document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));document.querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>{selectedDeck=b.dataset.deck;go('cards')});
if(page==='study'){on('flip','click',()=>{showAnswer=!showAnswer;render()});on('previous','click',()=>{studyIndex=Math.max(0,studyIndex-1);showAnswer=false;render()});on('skip','click',()=>{studyIndex++;showAnswer=false;render()});document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>rate(b.dataset.rate))}
if(page==='cards'){on('jump-add','click',()=>$('#add-form').scrollIntoView({behavior:'smooth'}));on('search','input',e=>{search=e.target.value;let list=data.cards.filter(c=>(selectedDeck==='all'||c.deckId===selectedDeck)&&(c.question+' '+c.answer+' '+c.tags.join(' ')).toLowerCase().includes(search.toLowerCase()));$('.card-list').innerHTML=list.map(c=>'<div class="card-row"><div><h3>'+esc(c.question)+'</h3><p>'+esc(c.answer)+'</p></div><button class="icon-btn" data-delete="'+c.id+'">×</button></div>').join('');$('.card-list').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteCard(b.dataset.delete))});on('deck-filter','change',e=>{selectedDeck=e.target.value;render()});on('add-card','submit',e=>{e.preventDefault();addCard($('#card-q').value,$('#card-a').value,$('#card-deck').value,$('#card-tags').value.split(',').map(x=>x.trim()).filter(Boolean));notify('Đã thêm flashcard.');render()});on('create-deck','click',()=>{let n=$('#deck-name').value.trim();if(!n)return;data.decks.push({id:uid(),name:n,color:['#239b78','#687bdd','#df994b'][data.decks.length%3]});save();render()});document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteCard(b.dataset.delete));document.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>{let c=data.cards.find(x=>x.id===b.dataset.study);if(c)c.dueAt=now();studyIndex=0;save();go('study')});document.querySelectorAll('[data-delete-deck]').forEach(b=>b.onclick=()=>{if(confirm('Xóa bộ thẻ này?')){data.decks=data.decks.filter(x=>x.id!==b.dataset.deleteDeck);data.cards=data.cards.filter(x=>x.deckId!==b.dataset.deleteDeck);save();render()}})}
if(page==='ai'){
  on('choose-file','click',async()=>{
    try{let f=await window.remindAPI.selectDocument();if(f){$('#ai-text').value=f.text;$('#file-name').textContent=f.name+(f.truncated?' · Đã giới hạn nội dung':'');notify('Đã đọc '+f.name)}}
    catch(e){$('#ai-error').textContent=e.message;$('#ai-error').classList.remove('hidden')}
  });
  on('generator-mode','change',e=>{
    const ollama=e.target.value==='ollama';
    $('#ollama-box').classList.toggle('hidden',!ollama);
    $('#offline-info').classList.toggle('hidden',ollama);
    if(ollama) checkOllamaUI();
  });
  on('check-ollama','click',checkOllamaUI);
  on('download-ollama','click',downloadOllamaUI);
  on('generate-ai','click',makeAI);
  if(window.remindAPI.onOllamaProgress) window.remindAPI.onOllamaProgress(updateOllamaProgress);
}

if(page==='settings'){on('toggle-theme','click',()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()});on('daily-goal','change',e=>{data.dailyGoal=Number(e.target.value);save()});on('toggle-reminder','click',async()=>{if(!data.reminderEnabled&&'Notification'in window){let p=await Notification.requestPermission();if(p!=='granted'){notify('Chưa cấp quyền thông báo');return}}data.reminderEnabled=!data.reminderEnabled;save();render()});on('reminder-time','change',e=>{data.reminderTime=e.target.value;save()});on('export','click',exportData);on('import-btn','click',()=>$('#import-file').click());on('import-file','change',e=>importData(e.target.files[0]));on('reset','click',()=>{if(confirm('Xóa toàn bộ dữ liệu ReMind?')){localStorage.removeItem(KEY);data=JSON.parse(JSON.stringify(seed));save();render()}})}
}
function deleteCard(id){if(confirm('Xóa flashcard này?')){data.cards=data.cards.filter(c=>c.id!==id);save();render()}}
$('#nav').addEventListener('click',e=>{let b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
$('#theme-toggle').onclick=()=>{data.theme=data.theme==='dark'?'light':'dark';save();render()};
$('#quick-ai').onclick=()=>go('ai');
$('#mobile-menu').onclick=()=>$('#sidebar').classList.toggle('open');
render();
})();
// Build revision: include the latest renderer security policy updates from app/index.html.
