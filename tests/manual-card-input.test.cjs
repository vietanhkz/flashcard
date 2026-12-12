'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseLineCards } = require('../app/manual-card-input.js');

test('parses one flashcard from a three-hyphen line', () => {
  const result = parseLineCards('-Định luật Boyle là gì? -Ở nhiệt độ không đổi, pV không đổi. -Chương 4');
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].question, 'Định luật Boyle là gì?');
  assert.equal(result.cards[0].answer, 'Ở nhiệt độ không đổi, pV không đổi.');
  assert.equal(result.cards[0].chapter, 'Chương 4');
  assert.deepEqual(result.cards[0].tags, ['Chương 4']);
});

test('parses multiple lines and does not treat a fourth hyphen as another field delimiter', () => {
  const result = parseLineCards([
    '-Câu 1? -Đáp án 1 -Chương 1',
    '-Câu 2? -Đáp án 2 -Chương 2 - phần mở rộng'
  ].join('\n'));
  assert.equal(result.cards.length, 2);
  assert.equal(result.cards[1].chapter, 'Chương 2 - phần mở rộng');
});

test('reports malformed lines without stopping valid lines', () => {
  const result = parseLineCards([
    '-Câu hợp lệ? -Đáp án -Chương 1',
    'Dòng thiếu dấu mở đầu -Đáp án -Chương 2',
    '-Thiếu trường đáp án'
  ].join('\n'));
  assert.equal(result.cards.length, 1);
  assert.equal(result.ignoredLines.length, 2);
  assert.equal(result.ignoredLines[0].line, 2);
  assert.equal(result.ignoredLines[1].line, 3);
});

test('ignores blank lines', () => {
  const result = parseLineCards('\n-Câu hỏi? -Câu trả lời -Chương 1\n\n');
  assert.equal(result.cards.length, 1);
});
