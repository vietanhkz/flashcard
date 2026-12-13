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

test('parses signed single true/false statements into the saved answer key', () => {
  const result = parseLineCards('+Oxi hóa xảy ra ở anode.\n-Khử xảy ra ở cathode.', 'tf_single');
  assert.equal(result.cards.length, 2);
  assert.equal(result.cards[0].tfStatement, 'Oxi hóa xảy ra ở anode.');
  assert.equal(result.cards[0].tfAnswer, 'Đúng');
  assert.equal(result.cards[1].tfStatement, 'Khử xảy ra ở cathode.');
  assert.equal(result.cards[1].tfAnswer, 'Sai');
});

test('treats a leading minus as a false answer in single true/false mode', () => {
  const result = parseLineCards('-Oxi hóa xảy ra ở anode.', 'tf_single');
  assert.equal(result.cards[0].tfStatement, 'Oxi hóa xảy ra ở anode.');
  assert.equal(result.cards[0].tfAnswer, 'Sai');
});

test('auto-detects signed four-statement imports when the mode is left on legacy', () => {
  const result = parseLineCards('+Ý đúng thứ nhất\\n-Ý sai thứ hai\\n+Ý đúng thứ ba\\n-Ý sai thứ tư');
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].preferredMode, 'tf_multi');
  assert.deepEqual(result.cards[0].statementTruth, [true, false, true, false]);
  assert.deepEqual(result.ignoredLines, []);
});

test('groups four signed lines into one multi-statement card and preserves each truth value', () => {
  const result = parseLineCards('+Ý đúng thứ nhất\n-Ý sai thứ hai\n+Ý đúng thứ ba\n-Ý sai thứ tư', 'tf_multi');
  assert.equal(result.cards.length, 1);
  assert.deepEqual(result.cards[0].statements, ['Ý đúng thứ nhất', 'Ý sai thứ hai', 'Ý đúng thứ ba', 'Ý sai thứ tư']);
  assert.deepEqual(result.cards[0].statementTruth, [true, false, true, false]);
  assert.equal(result.cards[0].preferredMode, 'tf_multi');
});

test('groups multiple sets of four signed lines into separate cards', () => {
  const lines = Array.from({length:8},(_,i)=>(i%2?'-':'+')+'Nhận định số '+(i+1)).join('\n');
  const result = parseLineCards(lines, 'tf_multi');
  assert.equal(result.cards.length, 2);
  assert.equal(result.cards[1].statements.length, 4);
  assert.deepEqual(result.cards[1].statementTruth, [true,false,true,false]);
});

test('keeps the legacy four-statements-on-one-line format compatible', () => {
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
  const result = parseLineCards('\n-Câu hỏi -Câu trả lời -Chương 1\n\n');
  assert.equal(result.cards.length, 1);
});
