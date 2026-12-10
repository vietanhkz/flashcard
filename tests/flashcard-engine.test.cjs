const test = require('node:test');
const assert = require('node:assert/strict');
const { generateOfflineCards } = require('../electron/flashcard-engine.cjs');

test('creates grounded definition cards without external AI', () => {
  const source = [
    'Polymer nhiệt dẻo là polymer bị nóng chảy khi đun nóng.',
    'Hầu hết polymer là những chất rắn, không bay hơi.',
    'PVC có tính chất cách điện tốt, bền với acid.',
    'PMMA được dùng để chế tạo thủy tinh hữu cơ.'
  ].join('\n');
  const cards = generateOfflineCards(source, 'Hóa học 12', 10);
  assert.ok(cards.length >= 3);
  assert.ok(cards.every(card => card.question && card.answer && card.source));
  assert.ok(cards.every(card => source.includes(card.source)));
  assert.ok(cards.some(card => card.question.includes('Polymer nhiệt dẻo')));
});

test('respects requested card limit and deduplicates questions', () => {
  const source = [
    'Polymer nhiệt dẻo là polymer bị nóng chảy khi đun nóng.',
    'Polymer nhiệt dẻo là polymer bị nóng chảy khi đun nóng.',
    'Cao su thiên nhiên có tính đàn hồi tốt, không thấm nước và khí.'
  ].join('\n');
  const cards = generateOfflineCards(source, 'Hóa học 12', 1);
  assert.equal(cards.length, 1);
});

test('fails clearly when source text is too short', () => {
  assert.throws(() => generateOfflineCards('Too short', 'Chemistry', 5), /quá ngắn/);
});

test('extracts reaction product when an arrow is present', () => {
  const source = '[Polymer acetate] + NaOH → [poly(vinyl alcohol)] + CH3COONa';
  const cards = generateOfflineCards(source, 'Hóa học 12', 5);
  assert.ok(cards.some(card => card.tags.includes('Phản ứng')));
});


test('creates focused subject-specific property and monomer cards', () => {
  const source = [
    'Tính chất vật lí của PE: Chất rắn, mềm dẻo, không tan trong nước.',
    'Monomer của PVC là vinyl chloride.',
    'Polymer nhiệt dẻo là polymer bị nóng chảy khi đun nóng.'
  ].join('\n');
  const cards = generateOfflineCards(source, 'Hóa học 12', 10);
  assert.ok(cards.some(card => card.tags.includes('Tính chất vật lí')));
  assert.ok(cards.some(card => card.tags.includes('Monomer')));
  assert.ok(cards.every(card => source.includes(card.source)));
});

test('extracts knowledge from exam-outline colon and bullet formats', () => {
  const source = [
    'Cao su buna-S: đồng trùng hợp buta-1,3-diene và styrene.',
    'Tính chất hóa học của polymer: phản ứng cắt mạch, giữ nguyên mạch và tăng mạch.'
  ].join('\n');
  const cards = generateOfflineCards(source, 'Hóa học 12', 10);
  assert.ok(cards.length >= 2);
  assert.ok(cards.every(card => card.source && card.answer));
});
