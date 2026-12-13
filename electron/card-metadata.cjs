'use strict';

const VALID_MODES = new Set(['flashcard', 'mcq', 'cloze', 'tf']);
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

function splitIntoChapters(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const sections = [];
  let currentTitle = '';
  let currentLines = [];
  const heading = /^\s*((?:chương|chuong|bài|bai|phần|phan|chapter)\s+(?:\d+|[ivxlcdm]+)\b[^\n]{0,120})\s*$/i;

  function flush() {
    const content = currentLines.join('\n').trim();
    if (content.length >= 30) sections.push({ title: currentTitle || 'Chưa phân chương', text: content });
    currentLines = [];
  }

  for (const line of lines) {
    const match = line.match(heading);
    if (match) {
      flush();
      currentTitle = match[1].trim().replace(/\s+/g, ' ').slice(0, 120);
    } else {
      currentLines.push(line);
    }
  }
  flush();

  if (sections.length < 2) {
    return [{ title: currentTitle || 'Chưa phân chương', text: String(text || '').trim() }];
  }
  return sections;
}

function inferQuestionType(card) {
  const question = String(card?.question || '').toLocaleLowerCase('vi');
  const answer = String(card?.answer || '').toLocaleLowerCase('vi');

  if (/(đúng hay sai|nhận định|phát biểu nào đúng|phát biểu nào sai|chọn phát biểu đúng)/i.test(question)) {
    return 'tf';
  }
  if (/(chọn đáp án|chọn phương án|phương án nào|câu nào sau đây|đáp án nào)/i.test(question)) {
    return 'mcq';
  }
  if (/(công thức|đơn vị|số oxi hóa|bao nhiêu|kí hiệu|ký hiệu)/i.test(question) ||
      /^[\w+\-−=()./·²³\s]{1,32}$/u.test(answer)) {
    return 'cloze';
  }
  return 'flashcard';
}

function inferDifficulty(card) {
  const combined = String(card?.question || '') + ' ' + String(card?.answer || '');
  const lower = combined.toLocaleLowerCase('vi');
  if (/(chứng minh|phân tích|so sánh|biện luận|vận dụng cao|giải thích vì sao|nhiều giai đoạn)/i.test(lower) || combined.length > 420) {
    return 'hard';
  }
  if (combined.length < 150 && !/[;:]/.test(combined)) return 'easy';
  return 'medium';
}

function decorateCards(cards, options = {}) {
  const chapterMode = options.chapterMode || 'auto';
  const chapterName = String(options.chapterName || '').trim().slice(0, 120);
  const requestedDifficulty = options.difficulty || 'auto';
  const requestedMode = options.cardType || 'auto';

  return (Array.isArray(cards) ? cards : []).map(card => {
    const chapter = chapterMode === 'manual' && chapterName
      ? chapterName
      : (String(card.chapter || chapterName || 'Chưa phân chương').slice(0, 120));
    const difficulty = VALID_DIFFICULTIES.has(requestedDifficulty)
      ? requestedDifficulty
      : (VALID_DIFFICULTIES.has(card.difficulty) ? card.difficulty : inferDifficulty(card));
    const preferredMode = VALID_MODES.has(requestedMode)
      ? requestedMode
      : (VALID_MODES.has(card.preferredMode) ? card.preferredMode : inferQuestionType(card));
    const tags = Array.from(new Set([
      ...(Array.isArray(card.tags) ? card.tags.map(String) : []),
      chapter,
      'Độ khó: ' + ({ easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' }[difficulty])
    ])).slice(0, 12);

    return {
      ...card,
      chapter,
      difficulty,
      preferredMode,
      tags
    };
  });
}

function generateCardsByChapter(text, subject, count, options = {}, generateOfflineCards) {
  if (typeof generateOfflineCards !== 'function') throw new TypeError('Missing offline card generator.');
  const limit = Math.min(200, Math.max(1, Number(count) || 10));
  const mode = options.chapterMode || 'auto';
  const manualName = String(options.chapterName || '').trim();
  let sections = mode === 'auto' ? splitIntoChapters(text) : [{
    title: mode === 'manual' && manualName ? manualName : 'Toàn tài liệu',
    text: String(text || '').trim()
  }];

  if (mode === 'manual' && manualName) sections = [{ title: manualName, text: String(text || '').trim() }];
  sections = sections.filter(section => section.text.length >= 30);
  if (!sections.length) sections = [{ title: manualName || 'Chưa phân chương', text: String(text || '').trim() }];

  const cards = [];
  const perSection = Math.max(1, Math.ceil(limit / sections.length));
  for (let index = 0; index < sections.length && cards.length < limit; index++) {
    const section = sections[index];
    const generated = generateOfflineCards(section.text, subject, Math.min(perSection, limit - cards.length));
    for (const card of generated) {
      if (cards.length >= limit) break;
      cards.push({ ...card, chapter: section.title });
    }
  }

  if (cards.length < limit && sections.length > 1) {
    const seen = new Set(cards.map(card => String(card.question || '').toLowerCase()));
    const extra = generateOfflineCards(String(text || ''), subject, limit - cards.length);
    for (const card of extra) {
      const key = String(card.question || '').toLowerCase();
      if (!seen.has(key) && cards.length < limit) {
        seen.add(key);
        cards.push(card);
      }
    }
  }

  return decorateCards(cards, options);
}

module.exports = { splitIntoChapters, inferQuestionType, inferDifficulty, decorateCards, generateCardsByChapter };
