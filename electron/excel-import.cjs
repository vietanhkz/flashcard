'use strict';
const QUESTION_HEADERS = new Set(['cauhoi','question','questions','hoi','front','term','prompt','mat truoc']);
const ANSWER_HEADERS = new Set(['dapan','traloi','answer','answers','back','definition','matsau']);
function normalizeHeader(value) {
  return String(value == null ? '' : value).normalize('NFC').toLocaleLowerCase('vi')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '');
}
function cellToText(value) {
  if (value == null) return '';
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : value.toLocaleDateString('vi-VN');
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value).trim();
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text.trim();
    if (Array.isArray(value.richText)) return value.richText.map(part => String(part.text || '')).join('').trim();
    if (Object.prototype.hasOwnProperty.call(value, 'result')) return cellToText(value.result);
  }
  return '';
}
function hasQuestionAnswerHeader(row) {
  const question = normalizeHeader(cellToText(row && row[0]));
  const answer = normalizeHeader(cellToText(row && row[1]));
  return QUESTION_HEADERS.has(question) && ANSWER_HEADERS.has(answer);
}
function cardsFromExcelRows(rows, filename = 'Excel', limit = 2000) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const maxCards = Math.min(2000, Math.max(1, Number(limit) || 2000));
  const firstRow = Array.isArray(rows[0]) ? rows[0] : [];
  const startAt = hasQuestionAnswerHeader(firstRow) ? 1 : 0;
  const cards = [];
  for (let index = startAt; index < rows.length && cards.length < maxCards; index++) {
    const row = Array.isArray(rows[index]) ? rows[index] : [];
    const question = cellToText(row[0]).slice(0, 1200);
    const answer = cellToText(row[1]).slice(0, 3000);
    if (question.length < 2 || answer.length < 1) continue;
    cards.push({ question, answer, tags: ['Excel'], source: String(filename) + ' · dòng ' + (index + 1) });
  }
  return cards;
}
module.exports = { cellToText, normalizeHeader, hasQuestionAnswerHeader, cardsFromExcelRows };
