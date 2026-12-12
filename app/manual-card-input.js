'use strict';

(function attachReMindManualInput(root) {
  function parseLineCards(input) {
    const lines = String(input == null ? '' : input).replace(/\r/g, '').split('\n');
    const cards = [];
    const ignoredLines = [];

    lines.forEach((rawLine, index) => {
      const line = rawLine.trim();
      if (!line) return;

      // The leading hyphen and the next two hyphens are the three field delimiters.
      // Any later hyphen is ordinary text and is not treated as another field.
      if (!line.startsWith('-')) {
        ignoredLines.push({ line: index + 1, reason: 'Thiếu dấu gạch ngang mở đầu.' });
        return;
      }

      const first = 0;
      const second = line.indexOf('-', first + 1);
      const third = second >= 0 ? line.indexOf('-', second + 1) : -1;
      if (second < 0 || third < 0) {
        ignoredLines.push({ line: index + 1, reason: 'Cần đủ 3 dấu gạch ngang để tách câu hỏi, câu trả lời và chương.' });
        return;
      }

      const question = line.slice(first + 1, second).trim();
      const answer = line.slice(second + 1, third).trim();
      const chapter = line.slice(third + 1).trim();

      if (question.length < 2 || !answer || !chapter) {
        ignoredLines.push({ line: index + 1, reason: 'Thiếu câu hỏi, câu trả lời hoặc tên chương.' });
        return;
      }

      cards.push({
        question: question.slice(0, 1200),
        answer: answer.slice(0, 4000),
        chapter: chapter.slice(0, 100),
        tags: [chapter.slice(0, 100)],
        preferredMode: 'flashcard',
        difficulty: 'medium'
      });
    });

    return { cards, ignoredLines, totalLines: lines.length };
  }

  const api = Object.freeze({ parseLineCards });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ReMindManualInput = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
