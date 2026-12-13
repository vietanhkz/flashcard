'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseLineCards } = require('../app/manual-card-input.js');

test('keeps the legacy line importer working', () => {
  const result = parseLineCards('-Định luật Boyle là gì? -Ở nhiệt độ không đổi, pV không đổi. -Chương 4');
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].question, 'Định luật Boyle là gì?');
  assert.equal(result.cards[0].answer, 'Ở nhiệt độ không đổi, pV không đổi.');
  assert.equal(result.cards[0].chapter, 'Chương 4');
  assert.deepEqual(result.cards[0].tags, ['Chương 4']);
});

test('parses a single true/false statement without revealing its truth value', () => {
  const result = parseLineCards('-Oxi hóa xảy ra ở anode.', 'tf_single');
  assert.equal(result.cards[0].preferredMode, 'tf');
  assert.equal(result.cards[0].tfStatement, 'Oxi hóa xảy ra ở anode.');
  assert.equal(result.cards[0].tfAnswer, '');
});

test('parses four separate true/false statements and stores only unmarked answer keys', () => {
  const result = parseLineCards('-Oxi hóa ở anode -Khử ở cathode -Electron chạy từ cathode đến anode -Cầu muối giữ trung hòa điện', 'tf_multi', { target: 'correct' });
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].statements.length, 4);
  assert.deepEqual(result.cards[0].statementTruth, [null, null, null, null]);
  assert.equal(result.cards[0].tfTarget, 'correct');
});

test('parses a cloze and rejects hidden segments longer than three words', () => {
  const accepted = parseLineCards('Trong pin, electron đi từ -anode- đến cathode.', 'cloze');
  assert.equal(accepted.cards[0].answer, 'anode');
  assert.equal(accepted.cards[0].clozeText, 'Trong pin, electron đi từ ________ đến cathode.');
  const rejected = parseLineCards('Điện tử đi từ -cực anode âm thứ- sang cathode.', 'cloze');
  assert.equal(rejected.cards.length, 0);
  assert.equal(rejected.ignoredLines.length, 1);
});

test('parses four distinct multiple-choice options with the first as the answer', () => {
  const result = parseLineCards('-Khí nào thoát ra khi Na phản ứng với nước? -H2 -O2 -Cl2 -N2', 'mcq');
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].answer, 'H2');
  assert.deepEqual(result.cards[0].choices, ['H2', 'O2', 'Cl2', 'N2']);
});

test('rejects duplicate multiple-choice options', () => {
  const result = parseLineCards('-Chọn khí -H2 -O2 -O2 -N2', 'mcq');
  assert.equal(result.cards.length, 0);
  assert.equal(result.ignoredLines.length, 1);
});

test('ignores malformed lines without stopping valid lines', () => {
  const result = parseLineCards('-Câu 1? -Đáp án -Chương 1\nnot a command', 'legacy');
  assert.equal(result.cards.length, 1);
  assert.equal(result.ignoredLines.length, 1);
});

test('ignores blank lines', () => {
  const result = parseLineCards('\n-Câu hỏi? -Câu trả lời -Chương 1\n\n');
  assert.equal(result.cards.length, 1);
});


test('parses four marked true-false statements on one line', () => {
  const input = '+Anode là nơi oxi hóa | -Cathode là nơi oxi hóa | +Cathode là nơi khử | -Electron chạy từ cathode đến anode';
  const result = parseLineCards(input, 'tf_multi', { target: 'correct' });
  assert.equal(result.cards.length, 1);
  assert.equal(result.ignoredLines.length, 0);
  assert.equal(result.cards[0].statements.length, 4);
  assert.deepEqual(result.cards[0].statementTruth, [true, false, true, false]);
  assert.equal(result.cards[0].tfTarget, 'correct');
  assert.equal(result.cards[0].preferredMode, 'tf_multi');
});

test('rejects a one-line marked true-false question with missing or extra statements', () => {
  const missing = parseLineCards('+Ý đúng | -Ý sai | +Ý đúng', 'tf_multi');
  const extra = parseLineCards('+Ý đúng | -Ý sai | +Ý đúng | -Ý sai | +Ý thêm', 'tf_multi');
  assert.equal(missing.cards.length, 0);
  assert.equal(extra.cards.length, 0);
  assert.equal(missing.ignoredLines.length, 1);
  assert.equal(extra.ignoredLines.length, 1);
});
