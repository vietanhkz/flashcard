'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cardsFromExcelRows } = require('../electron/excel-import.cjs');
test('imports question and answer from the first two columns and skips a Vietnamese header', () => {
  const cards = cardsFromExcelRows([
    ['Câu hỏi', 'Đáp án', 'Ghi chú không nhập'],
    ['Chất khử là gì?', 'Chất nhường electron.', 'Hóa học'],
    ['Đơn vị của lực?', 'Newton (N).', 'Vật lí']
  ], 'Bai hoc.xlsx');
  assert.equal(cards.length, 2);
  assert.equal(cards[0].question, 'Chất khử là gì?');
  assert.equal(cards[0].answer, 'Chất nhường electron.');
  assert.equal(cards[0].source, 'Bai hoc.xlsx · dòng 2');
  assert.equal(cards[1].answer, 'Newton (N).');
});
test('imports a headerless two-column worksheet and skips incomplete rows', () => {
  const cards = cardsFromExcelRows([
    ['Công thức nước', 'H2O'],
    ['', 'Bỏ qua vì thiếu câu hỏi'],
    ['Định nghĩa', 'Khái niệm cần nhớ'],
    ['Thiếu đáp án', null]
  ], 'flashcards.xlsx');
  assert.equal(cards.length, 2);
  assert.equal(cards[0].question, 'Công thức nước');
  assert.equal(cards[1].question, 'Định nghĩa');
});
test('handles numeric values, dates, rich text and caps imported rows', () => {
  const date = new Date('2026-01-02T00:00:00Z');
  const cards = cardsFromExcelRows([
    ['Q', 'A'],
    [12, 345],
    ['Ngày?', date],
    ['Rich?', { richText: [{ text: 'Nhiệt ' }, { text: 'độ' }] }],
    ['Extra?', 'Không nhập vượt giới hạn']
  ], 'data.xlsx', 3);
  assert.equal(cards.length, 3);
  assert.equal(cards[0].question, '12');
  assert.equal(cards[0].answer, '345');
  assert.ok(cards[1].answer);
  assert.equal(cards[2].answer, 'Nhiệt độ');
});
