const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../app/study-engine.js');

const cards = [
  { id: 'a', deckId: 'chem', question: 'Chất khử là gì?', answer: 'Chất nhường electron.', tags: ['oxi hóa khử'] },
  { id: 'b', deckId: 'chem', question: 'Chất oxi hóa là gì?', answer: 'Chất nhận electron.', tags: ['oxi hóa khử'] },
  { id: 'c', deckId: 'chem', question: 'Oxygen trong oxide thường có số oxi hóa bao nhiêu?', answer: '−2.', tags: ['số oxi hóa'] },
  { id: 'd', deckId: 'chem', question: 'Công thức nước là gì?', answer: 'H2O.', tags: ['công thức'] }
];

test('MCQ tạo lựa chọn duy nhất và giữ đáp án đúng', () => {
  const session = engine.buildPracticeSession(cards, 'mcq', 2, false);
  assert.equal(session.length, 2);
  assert.ok(session.every(item => item.type === 'mcq'));
  assert.ok(session.every(item => item.options.filter(option => option.correct).length === 1));
  assert.ok(session.every(item => new Set(item.options.map(option => engine.normalizeAnswer(option.text))).size === item.options.length));
});

test('Điền khuyết chấp nhận khác biệt dấu câu và chữ hoa', () => {
  const item = engine.buildPracticeSession([cards[0]], 'fill', 1, false)[0];
  assert.equal(engine.checkAnswer(item, 'CHẤT NHƯỜNG ELECTRON'), true);
  assert.equal(engine.checkAnswer(item, 'chất nhận electron'), false);
});

test('Đúng/Sai có thể sinh nhận định sai khi có quy tắc thay thế an toàn', () => {
  const item = engine.buildPracticeSession([cards[0]], 'tf', 1, false)[0];
  assert.equal(item.type, 'tf');
  assert.ok(item.statementAnswer);
  assert.ok(item.isTrue === true || item.isTrue === false);
  assert.equal(engine.checkAnswer(item, item.isTrue), true);
  assert.equal(engine.checkAnswer(item, !item.isTrue), false);
});

test('Nhận diện được thay đổi số liệu trong đáp án có số', () => {
  assert.notEqual(engine.makeFalseAnswer('Giá trị là −2.'), 'Giá trị là −2.');
});

test('Chế độ hỗn hợp chỉ trả về số câu đã yêu cầu', () => {
  const session = engine.buildPracticeSession(cards, 'mixed', 3, false);
  assert.equal(session.length, 3);
  assert.ok(session.every(item => ['flashcard', 'mcq', 'fill', 'tf'].includes(item.type)));
});
