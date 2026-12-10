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


test('extracts oxidation number facts with the original numeric sign', () => {
  const source = 'Số oxi hóa của oxygen trong phân tử nước H2O thông thường là −2.';
  const cards = generateOfflineCards(source, 'Hóa học 12', 5);
  assert.ok(cards.some(card => card.question.includes('oxygen') && card.answer.includes('−2')));
});

test('extracts units and formulas as focused questions', () => {
  const source = [
    'Đơn vị đo cường độ dòng điện là ampe.',
    'Nước có công thức phân tử là H2O.'
  ].join('\n');
  const cards = generateOfflineCards(source, 'Vật lí 12', 5);
  assert.ok(cards.some(card => card.tags.includes('Đơn vị') && card.answer.toLowerCase().includes('ampe')));
  assert.ok(cards.some(card => card.tags.includes('Công thức') && card.answer.includes('H2O')));
});

test('keeps table headers connected to row values', () => {
  const source = [
    'Chất\tMonomer\tỨng dụng',
    'Polyethylene\tEthylene monomer\tSản xuất túi và màng bọc',
    'PVC\tVinyl chloride monomer\tSản xuất ống nhựa'
  ].join('\n');
  const cards = generateOfflineCards(source, 'Hóa học 12', 10);
  assert.ok(cards.some(card => card.question.includes('Monomer của Polyethylene') && card.answer.includes('Ethylene')));
});
