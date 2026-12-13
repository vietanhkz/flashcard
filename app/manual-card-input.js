'use strict';

(function attachReMindManualInput(root) {
  const normalize = value => String(value || '').normalize('NFC').toLocaleLowerCase('vi')
    .replace(/[−–—]/g, '-').replace(/đ/g, 'd').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

  function splitHyphenFields(line) {
    const value = String(line || '').trim();
    if (!value.startsWith('-')) return null;
    const fields = [];
    let start = 1;
    for (let i = 1; i < value.length; i++) {
      if (value[i] === '-') {
        fields.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
    fields.push(value.slice(start).trim());
    return fields;
  }

  function signedStatement(line) {
    const match = String(line || '').trim().match(/^([+-])\s*(.+)$/);
    if (!match || match[2].trim().length < 3) return null;
    return { text: match[2].trim(), truth: match[1] === '+' };
  }

  function ignored(index, reason) {
    return { line: index + 1, reason };
  }

  function parseLineCards(input, mode = 'legacy', options = {}) {
    const lines = String(input == null ? '' : input).replace(/\r/g, '').split('\n');
    const cards = [];
    const ignoredLines = [];
    const signedMulti = [];

    lines.forEach((rawLine, index) => {
      const line = rawLine.trim();
      if (!line) return;
      let card = null;

      if (mode === 'legacy') {
        const fields = splitHyphenFields(line);
        if (!fields || fields.length < 3 || !fields[0] || !fields[1] || !fields[2]) {
          ignoredLines.push(ignored(index, 'Dùng mẫu -Câu hỏi -Câu trả lời -Tên chương.'));
          return;
        }
        card = {
          question: fields[0].slice(0, 1200),
          answer: fields[1].slice(0, 4000),
          chapter: fields.slice(2).join(' - ').slice(0, 100),
          tags: [fields.slice(2).join(' - ').slice(0, 100)],
          preferredMode: 'flashcard',
          difficulty: 'medium'
        };
      } else if (mode === 'tf_single') {
        const marked = signedStatement(line);
        const statement = marked ? marked.text : (line.startsWith('-') ? line.slice(1).trim() : '');
        if (statement.length < 3) {
          ignoredLines.push(ignored(index, 'Dùng mẫu +Nhận định đúng hoặc -Nhận định sai.'));
          return;
        }
        card = {
          question: 'Nhận định sau đây đúng hay sai?',
          answer: '',
          tfStatement: statement.slice(0, 1200),
          tfAnswer: marked ? (marked.truth ? 'Đúng' : 'Sai') : '',
          preferredMode: 'tf',
          difficulty: 'medium',
          tags: ['Đúng / Sai']
        };
      } else if (mode === 'tf_multi') {
        const legacyFields = splitHyphenFields(line);
        if (legacyFields && legacyFields.length === 4 && legacyFields.every(Boolean)) {
          const target = options.target === 'incorrect' ? 'incorrect' : 'correct';
          card = {
            question: target === 'incorrect' ? 'Chọn tất cả các ý sai.' : 'Chọn tất cả các ý đúng.',
            answer: '',
            statements: legacyFields.map(value => value.slice(0, 1000)),
            statementTruth: legacyFields.map(() => null),
            tfTarget: target,
            preferredMode: 'tf_multi',
            difficulty: 'medium',
            tags: ['Đúng / Sai nhiều ý']
          };
        } else {
          const marked = signedStatement(line);
          if (marked) {
            signedMulti.push({ ...marked, line: index });
            return;
          }
          ignoredLines.push(ignored(index, 'Mỗi nhận định có một dòng, bắt đầu bằng + (đúng) hoặc - (sai). Cứ 4 dòng tạo thành một câu 4 ý.'));
          return;
        }
        /* Legacy four-idea rows remain supported; signed lines are grouped below. */
        if (!card) {
          ignoredLines.push(ignored(index, 'Mỗi nhận định có một dòng, bắt đầu bằng + (đúng) hoặc - (sai). Cứ 4 dòng tạo thành một câu 4 ý.'));
          return;
        }
        const target = options.target === 'incorrect' ? 'incorrect' : 'correct';
        card = {
          question: target === 'incorrect' ? 'Chọn tất cả các ý sai.' : 'Chọn tất cả các ý đúng.',
          answer: '',
          statements: statements.map(value => value.slice(0, 1000)),
          statementTruth: statements.map(() => null),
          tfTarget: target,
          preferredMode: 'tf_multi',
          difficulty: 'medium',
          tags: ['Đúng / Sai nhiều ý']
        };
      } else if (mode === 'cloze') {
        const match = line.match(/-\s*([^-]+?)\s*-/);
        if (!match) {
          ignoredLines.push(ignored(index, 'Cần đặt phần muốn ẩn giữa hai dấu gạch ngang.'));
          return;
        }
        const answer = match[1].trim();
        const words = answer.match(/[^\s]+/g) || [];
        if (!answer || words.length > 3) {
          ignoredLines.push(ignored(index, 'Phần bị ẩn phải có từ 1 đến 3 từ.'));
          return;
        }
        const clozeText = line.slice(0, match.index) + '________' + line.slice(match.index + match[0].length);
        card = {
          question: 'Điền phần còn thiếu trong câu sau.',
          answer: answer.slice(0, 100),
          clozeText: clozeText.slice(0, 1600),
          preferredMode: 'cloze',
          difficulty: 'medium',
          tags: ['Điền khuyết']
        };
      } else if (mode === 'mcq') {
        const fields = splitHyphenFields(line);
        if (!fields || fields.length !== 5 || fields.some(value => !value)) {
          ignoredLines.push(ignored(index, 'Cần câu hỏi và đúng 4 đáp án theo mẫu -Câu hỏi -Đáp án 1 -Đáp án 2 -Đáp án 3 -Đáp án 4.'));
          return;
        }
        const [question, ...choices] = fields;
        const unique = new Set(choices.map(normalize));
        if (question.length < 3 || unique.size !== 4) {
          ignoredLines.push(ignored(index, '4 lựa chọn phải khác nhau và không được để trống.'));
          return;
        }
        card = {
          question: question.slice(0, 1200),
          answer: choices[0].slice(0, 500),
          choices: choices.map(value => value.slice(0, 500)),
          preferredMode: 'mcq',
          difficulty: 'medium',
          tags: ['Trắc nghiệm']
        };
      } else {
        ignoredLines.push(ignored(index, 'Chưa chọn đúng chế độ nhập.'));
        return;
      }

      if (card) cards.push(card);
    });

    if (mode === 'tf_multi' && signedMulti.length) {
      for (let start = 0; start < signedMulti.length; start += 4) {
        const group = signedMulti.slice(start, start + 4);
        if (group.length !== 4) {
          group.forEach(item => ignoredLines.push(ignored(item.line, 'Thiếu ý để đủ một nhóm 4 nhận định.')));
          continue;
        }
        cards.push({
          question: options.target === 'incorrect' ? 'Chọn tất cả các ý sai.' : 'Chọn tất cả các ý đúng.',
          answer: '',
          statements: group.map(item => item.text.slice(0, 1000)),
          statementTruth: group.map(item => item.truth),
          tfTarget: options.target === 'incorrect' ? 'incorrect' : 'correct',
          preferredMode: 'tf_multi',
          difficulty: 'medium',
          tags: ['Đúng / Sai nhiều ý']
        });
      }
    }

    return { cards, ignoredLines, totalLines: lines.length };
  }

  const api = Object.freeze({ parseLineCards, splitHyphenFields, signedStatement });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ReMindManualInput = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
