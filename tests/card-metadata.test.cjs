'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { splitIntoChapters, inferQuestionType, inferDifficulty, generateCardsByChapter } = require('../electron/card-metadata.cjs');

test('splits multi-chapter Vietnamese document headings', () => {
  const parts = splitIntoChapters([
    'CHƯƠNG 1: ĐIỆN HỌC',
    'Nội dung chương một đủ dài để đưa vào bộ sinh flashcard và có các kiến thức quan trọng.',
    'CHƯƠNG 2: TỪ TRƯỜNG',
    'Nội dung chương hai đủ dài để đưa vào bộ sinh flashcard và có các kiến thức quan trọng.'
  ].join('\n'));
  assert.equal(parts.length, 2);
  assert.match(parts[0].title, /CHƯƠNG 1/i);
  assert.match(parts[1].title, /CHƯƠNG 2/i);
});

test('classifies theory question modes and inferred difficulty', () => {
  assert.equal(inferQuestionType({ question: 'Nhận định nào sau đây đúng?', answer: '...' }), 'tf');
  assert.equal(inferQuestionType({ question: 'Đơn vị của lực là gì?', answer: 'Newton (N).' }), 'cloze');
  assert.equal(inferQuestionType({ question: 'Câu nào sau đây?', answer: 'A' }), 'mcq');
  assert.equal(inferDifficulty({ question: 'Chứng minh điều gì?', answer: 'Phân tích và biện luận nhiều giai đoạn.' }), 'hard');
});

test('generates within the requested count and attaches chapter/difficulty/type metadata', () => {
  const generator = (text, _subject, count) => Array.from({ length: Math.min(2, count) }, (_, i) => ({
    question: 'Công thức ' + i + ' là gì?',
    answer: 'P = U·I.',
    tags: ['Điện học']
  }));
  const cards = generateCardsByChapter(
    'CHƯƠNG 1: ĐIỆN HỌC\n' + 'Nội dung đủ dài để sinh thẻ. '.repeat(12) +
    '\nCHƯƠNG 2: TỪ TRƯỜNG\n' + 'Nội dung khác đủ dài để sinh thẻ. '.repeat(12),
    'Vật lí',
    4,
    { chapterMode: 'auto', difficulty: 'auto', cardType: 'auto' },
    generator
  );
  assert.ok(cards.length <= 4);
  assert.ok(cards.every(card => card.chapter && card.difficulty && card.preferredMode));
  assert.ok(cards.some(card => card.preferredMode === 'cloze'));
});
