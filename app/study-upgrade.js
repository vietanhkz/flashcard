(() => {
  'use strict';

  const KEY = 'remind-desktop-data-v1';
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  const now = () => Date.now();
  const icons = ['⚛️', '🧪', '🧬', 'π', '📖', '🇬🇧', '🌍', '🏛️', '💻', '⚡', '📚', '🧩', '🎯', '🔬', '📝'];
  const SUBJECTS = [
    { id: 'physics', name: 'Vật lí', icon: '⚛️', color: '#e8eaff' },
    { id: 'chemistry', name: 'Hóa học', icon: '🧪', color: '#e0f7ee' },
    { id: 'biology', name: 'Sinh học', icon: '🧬', color: '#e2f7ec' },
    { id: 'math', name: 'Toán học', icon: 'π', color: '#e6f1ff' },
    { id: 'literature', name: 'Ngữ văn', icon: '📖', color: '#fff0e6' },
    { id: 'english', name: 'Tiếng Anh', icon: '🇬🇧', color: '#f8eafb' },
    { id: 'history', name: 'Lịch sử', icon: '🏛️', color: '#fff4dc' },
    { id: 'geography', name: 'Địa lí', icon: '🌍', color: '#e7f5ff' },
    { id: 'informatics', name: 'Tin học', icon: '💻', color: '#e8eef8' },
    { id: 'tsa', name: 'TSA', icon: '⚡', color: '#fff0d9' },
    { id: 'other', name: 'Khác', icon: '📚', color: '#eef1f6' }
  ];
  let data;
  let activeView = '';
  let subjectFilter = 'all';
  let detailDeckId = null;
  let editingDeckId = null;
  let editingCardId = null;
  let showCardForm = false;
  let pendingImage = '';
  let selectedDeckIds = [];
  let practiceMode = 'mixed';
  let practiceCount = 20;
  let shuffleCards = true;
  let weakOnly = false;
  let practiceSession = [];
  let sessionIndex = 0;
  let sessionChecked = false;
  let sessionFlipped = false;
  let sessionResponse = null;
  let sessionManualRating = 'good';
  let sessionResults = [];

  function inferSubject(name) {
    const value = String(name || '').toLocaleLowerCase('vi');
    if (/vật\s*l[iíy]|physics|cơ học|dao động|điện học|nhiệt học/.test(value)) return 'physics';
    if (/h[oó]a|chemistry|polymer|este|amin|amino|điện phân|oxi hóa/.test(value)) return 'chemistry';
    if (/sinh|biology|di truyền|tế bào|sinh thái/.test(value)) return 'biology';
    if (/toán|math|đạo hàm|nguyên hàm|tích phân|hình học|đại số/.test(value)) return 'math';
    if (/ngữ văn|văn học|văn 12|thơ|truyện/.test(value)) return 'literature';
    if (/tiếng anh|english|ielts|vocabulary|grammar/.test(value)) return 'english';
    if (/lịch sử|history/.test(value)) return 'history';
    if (/địa lí|địa lý|geography/.test(value)) return 'geography';
    if (/tin học|lập trình|informatics|computer/.test(value)) return 'informatics';
    if (/\btsa\b|đánh giá tư duy/.test(value)) return 'tsa';
    return 'other';
  }

  function subjectInfo(id) {
    return (data.subjects || SUBJECTS).find(subject => subject.id === id) ||
      SUBJECTS.find(subject => subject.id === 'other');
  }

  function loadData() {
    try {
      data = JSON.parse(localStorage.getItem(KEY));
    } catch (_) {
      data = null;
    }
    if (!data || !Array.isArray(data.decks) || !Array.isArray(data.cards)) {
      data = { decks: [], cards: [], logs: [], dailyGoal: 20, theme: 'light' };
    }
    if (!Array.isArray(data.logs)) data.logs = [];
    if (!Array.isArray(data.subjects)) data.subjects = SUBJECTS.map(item => ({ ...item }));
    let migrated = false;
    data.decks.forEach(deck => {
      if (!deck.subjectId) { deck.subjectId = inferSubject(deck.name); migrated = true; }
      if (!deck.icon) { deck.icon = subjectInfo(deck.subjectId).icon; migrated = true; }
      if (!deck.practiceSettings) {
        deck.practiceSettings = { mode: 'mixed', count: 20, shuffle: true, weakOnly: false };
        migrated = true;
      }
      if (!deck.color || !/^#[0-9a-f]{6}$/i.test(deck.color)) {
        deck.color = subjectInfo(deck.subjectId).color;
        migrated = true;
      }
    });
    data.cards.forEach(card => {
      if (!Array.isArray(card.tags)) { card.tags = []; migrated = true; }
      if (typeof card.imageData !== 'string') card.imageData = '';
    });
    if (!data.practicePrefs) {
      data.practicePrefs = { mode: 'mixed', count: 20, shuffle: true, weakOnly: false };
      migrated = true;
    }
    if (!selectedDeckIds.length) selectedDeckIds = data.decks.map(deck => deck.id);
    if (migrated) saveData(false);
  }

  function saveData(showMessage) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      if (showMessage) toast('Đã lưu thay đổi.');
      return true;
    } catch (error) {
      toast('Không đủ dung lượng lưu trữ. Hãy giảm số ảnh đính kèm hoặc xóa ảnh không cần thiết.');
      return false;
    }
  }

  function toast(message) {
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    element.classList.remove('hidden');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.classList.add('hidden'), 3200);
  }

  function deckById(id) {
    return data.decks.find(deck => deck.id === id);
  }

  function cardsForDeck(id) {
    return data.cards.filter(card => card.deckId === id);
  }

  function safeImageSrc(value) {
    const source = String(value || '');
    return /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(source) && source.length < 950000
      ? source : '';
  }

  function setHeader(title) {
    const heading = $('#page-title');
    if (heading) heading.textContent = title;
    document.querySelectorAll('#nav [data-page]').forEach(button => {
      button.classList.toggle('active', button.dataset.page === (activeView === 'subjects' ? 'subjects' : 'practice-plus'));
    });
    if (document.documentElement.classList.contains('dark') !== (data.theme === 'dark')) {
      document.documentElement.classList.toggle('dark', data.theme === 'dark');
    }
  }

  function goView(view) {
    activeView = view;
    const title = view === 'subjects' ? (detailDeckId ? 'Chi tiết bộ thẻ' : 'Bộ thẻ của tôi')
      : view === 'practice-settings' ? 'Ôn tập theo bộ thẻ'
      : view === 'practice-session' ? 'Phiên ôn tập'
      : 'Kết quả ôn tập';
    setHeader(title);
    const content = $('#content');
    if (!content) return;
    if (view === 'subjects') content.innerHTML = detailDeckId ? renderDeckDetail() : renderSubjects();
    else if (view === 'practice-settings') content.innerHTML = renderPracticeSettings();
    else if (view === 'practice-session') content.innerHTML = renderSession();
    else content.innerHTML = renderResults();
    bindContent();
    if (window.innerWidth <= 760) $('#sidebar')?.classList.remove('open');
  }

  function subjectFilterBar() {
    const entries = [{ id: 'all', name: 'Tất cả môn', icon: '▦' }].concat(data.subjects);
    return '<div class="upg-subject-filters">' + entries.map(subject =>
      '<button class="upg-subject-chip ' + (subjectFilter === subject.id ? 'selected' : '') +
      '" data-action="filter-subject" data-id="' + esc(subject.id) + '">' +
      '<span>' + esc(subject.icon) + '</span>' + esc(subject.name) + '</button>'
    ).join('') + '</div>';
  }

  function renderSubjects() {
    const decks = data.decks.filter(deck => subjectFilter === 'all' || deck.subjectId === subjectFilter);
    const cards = decks.reduce((total, deck) => total + cardsForDeck(deck.id).length, 0);
    const deckGrid = decks.length ? decks.map(deck => {
      const count = cardsForDeck(deck.id).length;
      const learned = cardsForDeck(deck.id).filter(card => Number(card.reps || 0) >= 2).length;
      const subject = subjectInfo(deck.subjectId);
      return '<article class="upg-deck-card">' +
        '<div class="upg-deck-top"><div class="upg-deck-icon" style="background:' + esc(deck.color || subject.color) + '">' + esc(deck.icon || subject.icon) + '</div>' +
        '<span class="upg-subject-label">' + esc(subject.name) + '</span></div>' +
        '<h3>' + esc(deck.name) + '</h3><p>' + count + ' thẻ · ' + learned + ' thẻ đã học vững</p>' +
        '<div class="upg-progress"><i style="width:' + (count ? Math.round(learned / count * 100) : 0) + '%"></i></div>' +
        '<div class="upg-deck-actions"><button class="secondary-btn" data-action="edit-deck" data-id="' + esc(deck.id) + '">Tùy chỉnh</button>' +
        '<button class="primary-btn" data-action="open-deck" data-id="' + esc(deck.id) + '">Mở bộ thẻ →</button></div></article>';
    }).join('') : '<div class="empty"><h3>Chưa có bộ thẻ ở môn này</h3><p>Tạo bộ thẻ mới hoặc đổi bộ lọc môn học.</p></div>';
    return '<div class="upg-page-head"><div><div class="eyebrow">YOUR STUDY LIBRARY</div><h2>Bộ thẻ theo từng môn học</h2>' +
      '<p>Phân loại kiến thức, đổi biểu tượng và đặt chế độ ôn tập riêng cho từng bộ.</p></div>' +
      '<div class="upg-head-actions"><button class="secondary-btn" data-action="go-practice">Trộn bộ thẻ để ôn</button>' +
      '<button class="primary-btn" data-action="new-deck">＋ Tạo bộ thẻ</button></div></div>' +
      subjectFilterBar() +
      '<div class="upg-library-summary"><span><b>' + data.decks.length + '</b> bộ thẻ</span><span><b>' + data.cards.length + '</b> flashcard</span><span><b>' + cards + '</b> thẻ trong bộ lọc</span></div>' +
      '<div class="upg-deck-grid">' + deckGrid + '</div>' +
      (editingDeckId !== null ? renderDeckEditor() : '') +
      '<div class="upg-help-note"><span>💡</span><div><b>Mẹo tổ chức</b><p>Tách bộ thẻ theo môn và chương, ví dụ “Hóa 12 · Polymer · Tính chất hóa học”. Bạn vẫn có thể chọn nhiều bộ khác môn để trộn trong cùng một phiên.</p></div></div>';
  }

  function renderDeckEditor() {
    const deck = editingDeckId === 'new' ? null : deckById(editingDeckId);
    const subject = deck ? deck.subjectId : (subjectFilter === 'all' ? 'physics' : subjectFilter);
    const chosenIcon = deck ? deck.icon : subjectInfo(subject).icon;
    const prefs = deck && deck.practiceSettings ? deck.practiceSettings : { mode: 'mixed', count: 20, shuffle: true, weakOnly: false };
    return '<section class="panel upg-editor" id="deck-editor"><div class="upg-editor-head"><div><h3>' +
      (deck ? 'Tùy chỉnh bộ thẻ' : 'Tạo bộ thẻ mới') + '</h3><p class="sub">Chọn môn học, biểu tượng và cài đặt ôn tập mặc định.</p></div>' +
      '<button class="icon-btn" data-action="close-deck-editor" aria-label="Đóng">×</button></div>' +
      '<div class="upg-form-grid"><label>Tên bộ thẻ<input class="field" id="deck-name-edit" maxlength="80" value="' + esc(deck ? deck.name : '') + '" placeholder="Ví dụ: Polymer · Tính chất hóa học"></label>' +
      '<label>Môn học<select class="field" id="deck-subject-edit">' + data.subjects.map(item =>
        '<option value="' + esc(item.id) + '" ' + (subject === item.id ? 'selected' : '') + '>' + esc(item.icon + ' ' + item.name) + '</option>'
      ).join('') + '</select></label>' +
      '<label>Biểu tượng<select class="field" id="deck-icon-edit">' + icons.map(icon =>
        '<option value="' + esc(icon) + '" ' + (chosenIcon === icon ? 'selected' : '') + '>' + esc(icon) + '</option>'
      ).join('') + '</select></label>' +
      '<label>Chế độ ôn tập mặc định<select class="field" id="deck-mode-edit">' + modeOptions(prefs.mode || 'mixed') + '</select></label>' +
      '<label>Số thẻ mỗi phiên<select class="field" id="deck-count-edit">' + countOptions(prefs.count || 20) + '</select></label>' +
      '<label class="upg-inline-check"><input type="checkbox" id="deck-shuffle-edit" ' + (prefs.shuffle !== false ? 'checked' : '') + '> Trộn thứ tự thẻ khi ôn</label>' +
      '<label class="upg-inline-check"><input type="checkbox" id="deck-weak-edit" ' + (prefs.weakOnly ? 'checked' : '') + '> Ưu tiên thẻ còn yếu</label></div>' +
      '<div class="upg-form-actions">' + (deck ? '<button class="danger-btn" data-action="delete-deck" data-id="' + esc(deck.id) + '">Xóa bộ thẻ</button>' : '') +
      '<button class="secondary-btn" data-action="close-deck-editor">Hủy</button><button class="primary-btn" data-action="save-deck">Lưu bộ thẻ</button></div></section>';
  }

  function renderDeckDetail() {
    const deck = deckById(detailDeckId);
    if (!deck) { detailDeckId = null; return renderSubjects(); }
    const cards = cardsForDeck(deck.id);
    const rows = cards.map(card => '<article class="upg-card-row"><div class="upg-card-leading">' +
      (safeImageSrc(card.imageData) ? '<img src="' + safeImageSrc(card.imageData) + '" alt="Ảnh minh họa">' : '<span>' + esc(deck.icon || '▤') + '</span>') +
      '</div><div class="upg-card-copy"><div class="upg-card-meta">' + esc((card.tags || []).join(' · ') || 'Chưa gắn thẻ') + '</div>' +
      '<h4>' + esc(card.question) + '</h4><p>' + esc(card.answer) + '</p></div>' +
      '<div class="upg-row-actions"><button class="icon-btn" title="Sửa thẻ" data-action="edit-card" data-id="' + esc(card.id) + '">✎</button>' +
      '<button class="icon-btn" title="Xóa thẻ" data-action="delete-card" data-id="' + esc(card.id) + '">×</button></div></article>'
    ).join('') || '<div class="empty"><h3>Bộ thẻ đang trống</h3><p>Thêm thẻ thủ công hoặc tạo tự động từ tài liệu.</p></div>';
    return '<div class="upg-page-head"><div><div class="eyebrow">DECK DETAILS</div><h2>' + esc(deck.icon) + ' ' + esc(deck.name) + '</h2>' +
      '<p>' + esc(subjectInfo(deck.subjectId).name) + ' · ' + cards.length + ' flashcard</p></div>' +
      '<div class="upg-head-actions"><button class="secondary-btn" data-action="back-subjects">← Danh sách bộ thẻ</button>' +
      '<button class="primary-btn" data-action="new-card">＋ Thêm flashcard</button></div></div>' +
      '<div class="upg-detail-tools"><span class="upg-subject-label">' + esc(subjectInfo(deck.subjectId).icon + ' ' + subjectInfo(deck.subjectId).name) + '</span>' +
      '<button class="secondary-btn" data-action="edit-deck" data-id="' + esc(deck.id) + '">⚙ Cài đặt riêng</button>' +
      '<button class="secondary-btn" data-action="practice-this-deck" data-id="' + esc(deck.id) + '">▶ Ôn bộ thẻ này</button></div>' +
      '<div class="upg-card-list">' + rows + '</div>' +
      (showCardForm ? renderCardForm() : '');
  }

  function renderCardForm() {
    const card = editingCardId ? data.cards.find(item => item.id === editingCardId) : null;
    if (card && !pendingImage) pendingImage = safeImageSrc(card.imageData);
    const image = safeImageSrc(pendingImage);
    return '<section class="panel upg-editor" id="card-editor"><div class="upg-editor-head"><div><h3>' +
      (card ? 'Chỉnh sửa flashcard' : 'Tạo flashcard mới') + '</h3><p class="sub">Mỗi thẻ nên tập trung vào một ý hoặc một công thức.</p></div>' +
      '<button class="icon-btn" data-action="close-card-form">×</button></div>' +
      '<div class="upg-form-grid"><label class="upg-wide">Câu hỏi<textarea class="field" id="card-question-edit" rows="2" maxlength="1200" placeholder="Nhập câu hỏi...">' + esc(card ? card.question : '') + '</textarea></label>' +
      '<label class="upg-wide">Đáp án<textarea class="field" id="card-answer-edit" rows="3" maxlength="4000" placeholder="Nhập đáp án, giải thích hoặc công thức...">' + esc(card ? card.answer : '') + '</textarea></label>' +
      '<label>Chủ đề / tag<input class="field" id="card-tags-edit" value="' + esc(card ? (card.tags || []).join(', ') : '') + '" placeholder="Ví dụ: định nghĩa, công thức"></label>' +
      '<div class="upg-image-field"><label>Ảnh minh họa (PNG, JPG, WEBP)<input id="card-image-file" type="file" accept="image/png,image/jpeg,image/webp"></label>' +
      '<div class="upg-image-preview">' + (image ? '<img id="card-image-preview" src="' + image + '" alt="Ảnh minh họa">' : '<span id="card-image-preview-empty">Chưa có ảnh minh họa</span>') +
      '</div><div class="upg-image-actions"><small>Ảnh tự nén để tiết kiệm dung lượng offline.</small><button class="text-btn" data-action="remove-card-image" type="button">Gỡ ảnh</button></div></div></div>' +
      '<div class="upg-form-actions"><button class="secondary-btn" data-action="close-card-form">Hủy</button><button class="primary-btn" data-action="save-card">Lưu flashcard</button></div></section>';
  }

  function modeOptions(selected) {
    const options = [
      ['flashcard', 'Flashcard'],
      ['mcq', 'Nhiều lựa chọn'],
      ['fill', 'Điền khuyết'],
      ['tf', 'Đúng / Sai · Lí thuyết'],
      ['mixed', 'Luyện tập hỗn hợp']
    ];
    return options.map(item => '<option value="' + item[0] + '" ' + (selected === item[0] ? 'selected' : '') + '>' + item[1] + '</option>').join('');
  }

  function countOptions(selected) {
    return [10, 20, 30, 50, 100].map(count =>
      '<option value="' + count + '" ' + (Number(selected) === count ? 'selected' : '') + '>' + count + ' thẻ</option>'
    ).join('');
  }

  function modeTile(id, icon, title, description) {
    return '<button class="upg-mode-tile ' + (practiceMode === id ? 'active' : '') +
      '" data-action="select-mode" data-id="' + id + '"><span class="upg-mode-icon">' + icon + '</span><b>' +
      title + '</b><small>' + description + '</small></button>';
  }

  function renderPracticeSettings() {
    if (!selectedDeckIds.length) selectedDeckIds = data.decks.map(deck => deck.id);
    const totalSelected = data.cards.filter(card => selectedDeckIds.includes(card.deckId)).length;
    const selectedNames = selectedDeckIds.map(id => deckById(id)).filter(Boolean).map(deck => deck.name);
    const groups = data.subjects.map(subject => {
      const decks = data.decks.filter(deck => deck.subjectId === subject.id);
      if (!decks.length) return '';
      return '<section class="upg-subject-group"><h4><span>' + esc(subject.icon) + '</span>' + esc(subject.name) + '</h4>' +
        decks.map(deck => '<label class="upg-deck-check"><input type="checkbox" data-select-deck="' + esc(deck.id) + '" ' +
          (selectedDeckIds.includes(deck.id) ? 'checked' : '') + '><span class="upg-check-icon" style="background:' + esc(deck.color || subject.color) + '">' +
          esc(deck.icon || subject.icon) + '</span><span class="upg-check-copy"><b>' + esc(deck.name) + '</b><small>' +
          cardsForDeck(deck.id).length + ' thẻ</small></span><span class="upg-check-edit" data-action="edit-deck" data-id="' + esc(deck.id) + '">⚙</span></label>'
        ).join('') + '</section>';
    }).join('');
    return '<div class="upg-page-head"><div><div class="eyebrow">SMART PRACTICE BUILDER</div><h2>Thiết lập phiên ôn tập</h2>' +
      '<p>Chọn từng bộ thẻ, trộn kiến thức nhiều môn hoặc luyện riêng một chương.</p></div>' +
      '<button class="secondary-btn" data-action="back-subjects">← Quản lý bộ thẻ</button></div>' +
      '<div class="upg-practice-layout"><section class="panel upg-picker"><div class="upg-section-title"><div><h3>1. Chọn bộ thẻ muốn ôn</h3>' +
      '<p class="sub">Có thể chọn nhiều bộ thuộc các môn khác nhau.</p></div><div class="upg-picker-actions"><button class="text-btn" data-action="select-all-decks">Chọn tất cả</button>' +
      '<button class="text-btn" data-action="clear-decks">Bỏ chọn</button></div></div>' +
      '<div class="upg-group-list">' + (groups || '<div class="empty">Bạn chưa tạo bộ thẻ nào.</div>') + '</div>' +
      '<div class="upg-picker-foot"><b>' + selectedDeckIds.length + ' bộ được chọn</b><span>' + totalSelected + ' thẻ có sẵn</span></div></section>' +
      '<section class="panel upg-config"><div class="upg-section-title"><div><h3>2. Chọn chế độ ôn tập</h3><p class="sub">Ưu tiên câu hỏi lý thuyết hoặc luyện tổng hợp.</p></div></div>' +
      '<div class="upg-mode-grid">' +
      modeTile('flashcard', '▣', 'Flashcard', 'Lật thẻ hỏi – đáp') +
      modeTile('mcq', 'A B C', 'Nhiều lựa chọn', 'Chọn một đáp án đúng') +
      modeTile('fill', '__✎', 'Điền khuyết', 'Nhập khái niệm / công thức') +
      modeTile('tf', '✓ ×', 'Đúng / Sai', 'Kiểm tra nhận định lí thuyết') +
      modeTile('mixed', '⇄', 'Luyện tập hỗn hợp', 'Trộn nhiều dạng câu hỏi') +
      '</div><div class="upg-session-options"><label>Số câu / thẻ<select class="field" id="practice-count">' + countOptions(practiceCount) + '</select></label>' +
      '<label class="upg-inline-check"><input type="checkbox" id="practice-shuffle" ' + (shuffleCards ? 'checked' : '') + '> Trộn ngẫu nhiên</label>' +
      '<label class="upg-inline-check"><input type="checkbox" id="practice-weak" ' + (weakOnly ? 'checked' : '') + '> Ưu tiên thẻ còn yếu</label></div>' +
      '<div class="upg-session-summary"><div><span>♧</span><b>' + selectedDeckIds.length + '</b><small>bộ thẻ</small></div>' +
      '<div><span>▤</span><b>' + totalSelected + '</b><small>thẻ nguồn</small></div>' +
      '<div><span>◷</span><b>' + practiceCount + '</b><small>câu / phiên</small></div></div>' +
      '<button class="primary-btn upg-start-btn" data-action="start-practice">▶ Bắt đầu ôn tập</button>' +
      '<p class="upg-disclaimer">Câu Đúng / Sai được tạo từ các phép biến đổi có quy tắc (ví dụ: đổi nhường/nhận electron hoặc thay số). Hãy kiểm tra thẻ gốc trước khi dùng làm đề kiểm tra chính thức.</p>' +
      '</section></div>';
  }

  function currentItem() {
    return practiceSession[sessionIndex] || null;
  }

  function imageBlock(item) {
    const image = safeImageSrc(item && item.imageData);
    return image ? '<div class="upg-session-image"><img src="' + image + '" alt="Ảnh minh họa cho câu hỏi"></div>' : '';
  }

  function renderSession() {
    const item = currentItem();
    if (!item) return renderResults();
    const card = data.cards.find(value => value.id === item.cardId);
    const typeLabels = { flashcard: 'FLASHCARD', mcq: 'TRẮC NGHIỆM', fill: 'ĐIỀN KHUYẾT', tf: 'ĐÚNG / SAI · LÍ THUYẾT' };
    const title = item.type === 'tf'
      ? 'Nhận định: ' + String(item.question || '').replace(/[?。]+$/, '') + '. Đáp án nêu: “' + item.statementAnswer + '”. Nhận định này đúng hay sai?'
      : item.question;
    let body = '';
    if (item.type === 'flashcard') {
      body = '<div class="upg-answer-area">' + (sessionFlipped ? '<div class="upg-answer-label">ĐÁP ÁN</div><p>' + esc(item.answer) + '</p>' :
        '<p class="sub">Hãy tự trả lời trong đầu trước khi xem đáp án.</p>') + '</div>' +
        '<div class="upg-session-actions">' + (sessionFlipped ?
          '<button class="rate again" data-action="rate-flashcard" data-id="again">Chưa nhớ</button><button class="rate hard" data-action="rate-flashcard" data-id="hard">Khó</button><button class="rate good" data-action="rate-flashcard" data-id="good">Đã nhớ</button><button class="rate easy" data-action="rate-flashcard" data-id="easy">Dễ</button>' :
          '<button class="primary-btn" data-action="flip-answer">Hiện đáp án ↻</button>') + '</div>';
    } else if (item.type === 'mcq') {
      body = '<div class="upg-choice-list">' + item.options.map((option, index) =>
        '<button class="upg-choice ' + (sessionResponse === option.text ? 'chosen' : '') + '" data-action="choose-option" data-value="' + esc(option.text) + '">' +
        '<span>' + String.fromCharCode(65 + index) + '</span><b>' + esc(option.text) + '</b></button>'
      ).join('') + '</div>' + checkedFeedback(item);
    } else if (item.type === 'fill') {
      body = '<div class="upg-fill-input"><label for="fill-answer">Nhập đáp án còn thiếu</label><input class="field" id="fill-answer" value="' +
        esc(sessionResponse || '') + '" placeholder="Nhập đáp án hoặc công thức...">' +
        '</div>' + checkedFeedback(item);
    } else if (item.type === 'tf') {
      body = '<div class="upg-tf-actions"><button class="upg-tf-choice ' + (sessionResponse === true ? 'chosen' : '') +
        '" data-action="choose-tf" data-value="true">✓ ĐÚNG</button><button class="upg-tf-choice false ' +
        (sessionResponse === false ? 'chosen' : '') + '" data-action="choose-tf" data-value="false">× SAI</button></div>' +
        checkedFeedback(item);
    }
    const subject = subjectInfo(deckById(item.deckId)?.subjectId || 'other');
    return '<div class="upg-session-top"><button class="secondary-btn" data-action="quit-session">← Kết thúc phiên</button>' +
      '<span class="upg-pill">' + esc(subject.icon + ' ' + subject.name) + '</span><span class="upg-session-progress">' +
      (sessionIndex + 1) + ' / ' + practiceSession.length + '</span></div>' +
      '<div class="upg-progress upg-session-track"><i style="width:' + Math.round((sessionIndex + 1) / practiceSession.length * 100) + '%"></i></div>' +
      '<section class="upg-question-card"><div class="upg-question-meta"><span>' + esc(typeLabels[item.type] || 'ÔN TẬP') +
      '</span><span>' + esc(deckById(item.deckId)?.name || '') + '</span></div>' +
      imageBlock(item) + '<h2>' + esc(title) + '</h2>' + body +
      (item.type !== 'flashcard' ? (sessionChecked ?
        '<div class="upg-session-actions"><button class="primary-btn" data-action="next-question">Câu tiếp theo →</button></div>' :
        '<div class="upg-session-actions"><button class="primary-btn" data-action="check-question">Kiểm tra đáp án</button></div>') : '') +
      '</section>' +
      (item.source ? '<div class="upg-source-note"><b>Trích đoạn nguồn:</b> ' + esc(item.source) + '</div>' : '');
  }

  function checkedFeedback(item) {
    if (!sessionChecked) return '';
    const correct = sessionResults[sessionResults.length - 1]?.correct;
    return '<div class="upg-feedback ' + (correct ? 'correct' : 'incorrect') + '">' +
      '<b>' + (correct ? '✓ Chính xác' : '✕ Chưa chính xác') + '</b>' +
      '<p>Đáp án tham chiếu: ' + esc(item.type === 'tf' ? (item.isTrue ? 'Đúng' : 'Sai') : item.answer) + '</p>' +
      (item.source ? '<small>Đối chiếu lại nguồn: ' + esc(item.source) + '</small>' : '') +
      '</div>';
  }

  function renderResults() {
    const checked = sessionResults.filter(result => result.scored);
    const correct = checked.filter(result => result.correct).length;
    const total = checked.length;
    const percent = total ? Math.round(correct / total * 100) : 0;
    const wrongIds = sessionResults.filter(result => result.scored && !result.correct).map(result => result.cardId);
    return '<div class="upg-results panel"><div class="upg-results-icon">✓</div><div class="eyebrow">SESSION COMPLETE</div>' +
      '<h2>Hoàn thành phiên ôn tập!</h2><p class="sub">Bạn đã hoàn thành ' + practiceSession.length + ' câu hỏi.</p>' +
      '<div class="upg-result-score"><b>' + (total ? percent + '%' : '✓') + '</b><span>' +
      (total ? correct + ' / ' + total + ' câu đúng' : 'Đã tự đánh giá xong flashcard') + '</span></div>' +
      '<div class="upg-result-stats"><div><b>' + practiceSession.length + '</b><small>Tổng câu</small></div><div><b>' + correct + '</b><small>Đúng</small></div>' +
      '<div><b>' + (total - correct) + '</b><small>Cần xem lại</small></div></div>' +
      '<div class="upg-form-actions"><button class="secondary-btn" data-action="back-practice">Thiết lập phiên mới</button>' +
      (wrongIds.length ? '<button class="primary-btn" data-action="retry-wrong">Ôn lại câu sai (' + wrongIds.length + ')</button>' : '') +
      '</div></div>';
  }

  function saveDeck() {
    const name = $('#deck-name-edit')?.value.trim();
    const subjectId = $('#deck-subject-edit')?.value;
    if (!name) { toast('Hãy nhập tên bộ thẻ.'); return; }
    let deck = editingDeckId === 'new' ? null : deckById(editingDeckId);
    const icon = $('#deck-icon-edit')?.value || subjectInfo(subjectId).icon;
    const prefs = {
      mode: $('#deck-mode-edit')?.value || 'mixed',
      count: Number($('#deck-count-edit')?.value || 20),
      shuffle: Boolean($('#deck-shuffle-edit')?.checked),
      weakOnly: Boolean($('#deck-weak-edit')?.checked)
    };
    if (!deck) {
      deck = { id: uid(), name, subjectId, icon, color: subjectInfo(subjectId).color, practiceSettings: prefs };
      data.decks.push(deck);
    } else {
      deck.name = name;
      deck.subjectId = subjectId;
      deck.icon = icon;
      deck.color = subjectInfo(subjectId).color;
      deck.practiceSettings = prefs;
    }
    editingDeckId = null;
    if (!saveData()) return;
    if (!selectedDeckIds.includes(deck.id)) selectedDeckIds.push(deck.id);
    goView('subjects');
    toast('Đã lưu bộ thẻ.');
  }

  function deleteDeck(id) {
    const deck = deckById(id);
    if (!deck || !confirm('Xóa bộ thẻ “' + deck.name + '” và toàn bộ flashcard bên trong?')) return;
    const removed = new Set(data.cards.filter(card => card.deckId === id).map(card => card.id));
    data.cards = data.cards.filter(card => card.deckId !== id);
    data.decks = data.decks.filter(item => item.id !== id);
    data.logs = data.logs.filter(log => !removed.has(log.cardId));
    selectedDeckIds = selectedDeckIds.filter(value => value !== id);
    editingDeckId = null;
    detailDeckId = null;
    saveData();
    goView('subjects');
    toast('Đã xóa bộ thẻ.');
  }

  function openCardForm(id) {
    editingCardId = id || null;
    showCardForm = true;
    const existing = id ? data.cards.find(card => card.id === id) : null;
    pendingImage = existing ? safeImageSrc(existing.imageData) : '';
    goView('subjects');
    setTimeout(() => $('#card-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 20);
  }

  function saveCard() {
    const question = $('#card-question-edit')?.value.trim();
    const answer = $('#card-answer-edit')?.value.trim();
    if (!question || !answer) { toast('Câu hỏi và đáp án không được để trống.'); return; }
    const tags = ($('#card-tags-edit')?.value || '').split(',').map(item => item.trim()).filter(Boolean).slice(0, 12);
    let card = editingCardId ? data.cards.find(item => item.id === editingCardId) : null;
    if (!card) {
      card = {
        id: uid(), deckId: detailDeckId, createdAt: now(), dueAt: now(),
        interval: 0, ease: 2.5, reps: 0, lapses: 0
      };
      data.cards.push(card);
    }
    card.question = question;
    card.answer = answer;
    card.tags = tags;
    card.imageData = safeImageSrc(pendingImage);
    card.updatedAt = now();
    showCardForm = false;
    editingCardId = null;
    pendingImage = '';
    if (!saveData()) return;
    goView('subjects');
    toast('Đã lưu flashcard.');
  }

  function deleteCard(id) {
    if (!confirm('Xóa flashcard này?')) return;
    data.cards = data.cards.filter(card => card.id !== id);
    data.logs = data.logs.filter(log => log.cardId !== id);
    saveData();
    goView('subjects');
    toast('Đã xóa flashcard.');
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(png|jpeg|webp)$/i.test(file.type)) return reject(new Error('Chỉ hỗ trợ ảnh PNG, JPG hoặc WEBP.'));
      if (file.size > 8 * 1024 * 1024) return reject(new Error('Ảnh quá lớn. Hãy chọn ảnh dưới 8 MB.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
        image.onload = () => {
          const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext('2d');
          if (!context) return reject(new Error('Không thể xử lý ảnh trên thiết bị này.'));
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          let result = canvas.toDataURL('image/jpeg', 0.78);
          if (result.length > 650000) {
            canvas.width = Math.max(1, Math.round(canvas.width * 0.75));
            canvas.height = Math.max(1, Math.round(canvas.height * 0.75));
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            result = canvas.toDataURL('image/jpeg', 0.62);
          }
          if (result.length > 900000) return reject(new Error('Ảnh sau khi nén vẫn quá lớn. Hãy chọn ảnh nhỏ hơn.'));
          resolve(result);
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function startPractice() {
    const selected = data.cards.filter(card => selectedDeckIds.includes(card.deckId));
    const filtered = weakOnly ? selected.filter(card =>
      Number(card.reps || 0) === 0 || Number(card.lapses || 0) > 0 || Number(card.ease || 2.5) < 2.3
    ) : selected;
    if (!filtered.length) {
      toast(selected.length ? 'Không có thẻ yếu trong lựa chọn hiện tại.' : 'Hãy chọn ít nhất một bộ thẻ có flashcard.');
      return;
    }
    practiceSession = window.ReMindStudyEngine.buildPracticeSession(filtered, practiceMode, practiceCount, shuffleCards);
    if (!practiceSession.length) { toast('Không tạo được câu hỏi từ các thẻ đã chọn.'); return; }
    data.practicePrefs = { mode: practiceMode, count: practiceCount, shuffle: shuffleCards, weakOnly };
    saveData();
    sessionIndex = 0;
    sessionChecked = false;
    sessionFlipped = false;
    sessionResponse = null;
    sessionManualRating = 'good';
    sessionResults = [];
    goView('practice-session');
  }

  function scheduleCard(card, rating) {
    const day = 86400000;
    let interval = Number(card.interval || 0);
    let ease = Number(card.ease || 2.5);
    if (rating === 'again') {
      interval = 10 / 1440;
      card.reps = 0;
      card.lapses = Number(card.lapses || 0) + 1;
      ease = Math.max(1.3, ease - 0.2);
    } else if (rating === 'hard') {
      interval = Math.max(1, interval === 0 ? 1 : interval * 1.2);
      ease = Math.max(1.3, ease - 0.15);
      card.reps = Number(card.reps || 0) + 1;
    } else if (rating === 'good') {
      interval = interval === 0 ? 1 : interval === 1 ? 3 : interval * ease;
      card.reps = Number(card.reps || 0) + 1;
    } else {
      interval = interval === 0 ? 4 : interval === 1 ? 5 : interval * ease * 1.3;
      ease = Math.min(3, ease + 0.15);
      card.reps = Number(card.reps || 0) + 1;
    }
    card.interval = Math.min(365, Math.max(10 / 1440, interval));
    card.ease = ease;
    card.dueAt = now() + card.interval * day;
    card.lastReviewed = now();
  }

  function checkQuestion() {
    const item = currentItem();
    if (!item || sessionChecked) return;
    if (item.type === 'fill') sessionResponse = $('#fill-answer')?.value || '';
    if (sessionResponse === null || sessionResponse === '') { toast('Hãy chọn hoặc nhập đáp án trước.'); return; }
    const correct = window.ReMindStudyEngine.checkAnswer(item, sessionResponse);
    sessionChecked = true;
    sessionResults.push({ cardId: item.cardId, correct, scored: true });
    const card = data.cards.find(value => value.id === item.cardId);
    if (card) {
      scheduleCard(card, correct ? 'good' : 'again');
      data.logs.push({ id: uid(), cardId: card.id, rating: correct ? 'good' : 'again', reviewedAt: now() });
      saveData();
    }
    goView('practice-session');
  }

  function nextQuestion() {
    if (!sessionChecked) return;
    sessionIndex++;
    sessionChecked = false;
    sessionResponse = null;
    sessionFlipped = false;
    if (sessionIndex >= practiceSession.length) goView('practice-results');
    else goView('practice-session');
  }

  function rateFlashcard(rating) {
    const item = currentItem();
    if (!item || !sessionFlipped) return;
    const card = data.cards.find(value => value.id === item.cardId);
    if (card) {
      scheduleCard(card, rating);
      data.logs.push({ id: uid(), cardId: card.id, rating, reviewedAt: now() });
      saveData();
    }
    sessionResults.push({ cardId: item.cardId, correct: rating !== 'again', scored: false });
    nextFlashcard();
  }

  function nextFlashcard() {
    sessionIndex++;
    sessionFlipped = false;
    if (sessionIndex >= practiceSession.length) goView('practice-results');
    else goView('practice-session');
  }

  function bindContent() {
    const content = $('#content');
    if (!content) return;
    content.onclick = event => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      const id = button.dataset.id;
      if (action === 'filter-subject') { subjectFilter = id; goView('subjects'); }
      else if (action === 'new-deck') { editingDeckId = 'new'; goView('subjects'); $('#deck-editor')?.scrollIntoView({ behavior: 'smooth' }); }
      else if (action === 'edit-deck') { editingDeckId = id; goView('subjects'); $('#deck-editor')?.scrollIntoView({ behavior: 'smooth' }); }
      else if (action === 'close-deck-editor') { editingDeckId = null; goView('subjects'); }
      else if (action === 'save-deck') saveDeck();
      else if (action === 'delete-deck') deleteDeck(id);
      else if (action === 'open-deck') { detailDeckId = id; editingDeckId = null; goView('subjects'); }
      else if (action === 'back-subjects') { detailDeckId = null; showCardForm = false; editingCardId = null; pendingImage = ''; goView('subjects'); }
      else if (action === 'new-card') openCardForm(null);
      else if (action === 'edit-card') openCardForm(id);
      else if (action === 'close-card-form') { showCardForm = false; editingCardId = null; pendingImage = ''; goView('subjects'); }
      else if (action === 'save-card') saveCard();
      else if (action === 'remove-card-image') { pendingImage = ''; goView('subjects'); }
      else if (action === 'delete-card') deleteCard(id);
      else if (action === 'go-practice') goView('practice-settings');
      else if (action === 'practice-this-deck') { selectedDeckIds = [id]; const deck = deckById(id); if (deck?.practiceSettings) { practiceMode = deck.practiceSettings.mode || 'mixed'; practiceCount = Number(deck.practiceSettings.count || 20); shuffleCards = deck.practiceSettings.shuffle !== false; weakOnly = Boolean(deck.practiceSettings.weakOnly); } goView('practice-settings'); }
      else if (action === 'select-mode') { practiceMode = id; goView('practice-settings'); }
      else if (action === 'select-all-decks') { selectedDeckIds = data.decks.map(deck => deck.id); goView('practice-settings'); }
      else if (action === 'clear-decks') { selectedDeckIds = []; goView('practice-settings'); }
      else if (action === 'start-practice') startPractice();
      else if (action === 'flip-answer') { sessionFlipped = true; goView('practice-session'); }
      else if (action === 'rate-flashcard') rateFlashcard(id);
      else if (action === 'choose-option') { if (!sessionChecked) { sessionResponse = button.dataset.value; goView('practice-session'); } }
      else if (action === 'choose-tf') { if (!sessionChecked) { sessionResponse = button.dataset.value === 'true'; goView('practice-session'); } }
      else if (action === 'check-question') checkQuestion();
      else if (action === 'next-question') nextQuestion();
      else if (action === 'quit-session') { if (confirm('Kết thúc phiên ôn tập hiện tại?')) goView('practice-settings'); }
      else if (action === 'back-practice') goView('practice-settings');
      else if (action === 'retry-wrong') {
        const ids = new Set(sessionResults.filter(result => result.scored && !result.correct).map(result => result.cardId));
        const cards = data.cards.filter(card => ids.has(card.id));
        practiceSession = window.ReMindStudyEngine.buildPracticeSession(cards, practiceMode, 100, true);
        sessionIndex = 0; sessionChecked = false; sessionFlipped = false; sessionResponse = null; sessionResults = [];
        goView('practice-session');
      }
    };
    content.onchange = async event => {
      const target = event.target;
      if (target.matches('[data-select-deck]')) {
        const id = target.dataset.selectDeck;
        if (target.checked && !selectedDeckIds.includes(id)) selectedDeckIds.push(id);
        if (!target.checked) selectedDeckIds = selectedDeckIds.filter(value => value !== id);
        goView('practice-settings');
      }
      if (target.id === 'practice-count') { practiceCount = Number(target.value); goView('practice-settings'); }
      if (target.id === 'practice-shuffle') { shuffleCards = target.checked; goView('practice-settings'); }
      if (target.id === 'practice-weak') { weakOnly = target.checked; goView('practice-settings'); }
      if (target.id === 'card-image-file') {
        try {
          pendingImage = await compressImage(target.files[0]);
          goView('subjects');
          toast('Đã thêm ảnh và tối ưu dung lượng.');
        } catch (error) { toast(error.message); }
      }
    };
  }

  document.addEventListener('click', event => {
    const navButton = event.target.closest('#nav [data-page]');
    if (!navButton) return;
    const page = navButton.dataset.page;
    if (page === 'subjects') {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      detailDeckId = null;
      editingDeckId = null;
      showCardForm = false;
      goView('subjects');
    } else if (page === 'practice-plus') {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      practiceMode = data.practicePrefs?.mode || practiceMode;
      practiceCount = Number(data.practicePrefs?.count || practiceCount);
      shuffleCards = data.practicePrefs?.shuffle !== false;
      weakOnly = Boolean(data.practicePrefs?.weakOnly);
      goView('practice-settings');
    } else if (activeView) {
      activeView = '';
      loadData();
      if (typeof window.remindSyncData === 'function') window.remindSyncData();
    }
  }, true);

  loadData();
  // Re-sync the legacy renderer whenever the upgrade writes to the same offline data store.
  if (!window.remindSyncData) {
    window.remindSyncData = function () {
      loadData();
      if (activeView) goView(activeView);
    };
  }
})();