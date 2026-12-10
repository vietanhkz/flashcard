'use strict';

/**
 * Deterministic local flashcard drafting.
 * Answers are extracted from source sentences; no model, API, or network is used.
 */
function generateOfflineCards(rawText, subject = 'Kiến thức chung', requestedCount = 10) {
  const text = String(rawText || '').replace(/\r/g, '').slice(0, 60000);
  const count = Math.min(50, Math.max(1, Number(requestedCount) || 10));
  if (text.trim().length < 40) throw new Error('Tài liệu quá ngắn. Hãy chọn tài liệu có nội dung văn bản.');

  const clean = value => String(value || '').replace(/\s+/g, ' ').replace(/^[\s•●▪◦\-–—*]+\s*/, '').trim();
  const rawLines = text.split(/\n+/).map(clean).filter(Boolean);
  const lines = rawLines.filter(line => {
    if (line.length < 25 || line.length > 1200) return false;
    if (/^(trang\s+\d+|remind\s*\||hành trình chinh phục|website:|pham van trong education)/i.test(line)) return false;
    if (/^[\d\s|•·–—-]+$/.test(line)) return false;
    return true;
  });

  const segments = [];
  let buffer = '';
  for (const line of lines) {
    const startsNew = /^(?:[-•●▪◦]|\d+[.)]\s|[A-ZÀ-ỸĐ0-9][^.!?]{1,60}:)/.test(line);
    if (buffer && (startsNew || /[.!?;:]$/.test(buffer) || buffer.length > 520)) {
      segments.push(buffer);
      buffer = '';
    }
    buffer = buffer ? buffer + ' ' + line : line;
    if (/[.!?]$/.test(line)) {
      segments.push(buffer);
      buffer = '';
    }
  }
  if (buffer) segments.push(buffer);

  const sentenceSegments = [];
  for (const segment of segments) {
    const parts = segment.split(/(?<=[.!?])\s+(?=[A-ZÀ-ỸĐ0-9])/u);
    for (const part of parts) if (clean(part).length >= 20) sentenceSegments.push(clean(part));
  }

  const candidates = [];
  const seen = new Set();
  const add = (question, answer, source, kind, score = 1) => {
    question = clean(question).replace(/[?.!]+$/, '') + '?';
    answer = clean(answer).replace(/^[=:—\-–]\s*/, '');
    source = clean(source);
    if (question.length < 8 || answer.length < 3 || source.length < 20 || question.length > 230 || answer.length > 700) return;
    if (/^(trang|hành trình chinh phục|remind)/i.test(question)) return;
    const key = question.toLocaleLowerCase('vi');
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ question, answer, tags: [subject || 'Kiến thức chung', kind], source, score });
  };

  for (const source of sentenceSegments) {
    const s = clean(source).replace(/^[\d.)]+\s*/, '');
    if (s.length < 25 || s.length > 700) continue;

    let m = s.match(/^(.{2,110}?)\s+(?:là|được gọi là|còn gọi là|có tên là)\s+(.{5,420})[.!]?$/i);
    if (m && !/^(ví dụ|chú ý|lưu ý|trong đó|ngược lại|tuy nhiên)$/i.test(clean(m[1]))) {
      add(clean(m[1]) + ' là gì', clean(m[2]), s, 'Định nghĩa', 100);
    }

    m = s.match(/^(.{2,100}?)\s+(?:có tính chất|có đặc điểm|đặc trưng bởi|có khả năng)\s+(.{5,420})[.!]?$/i);
    if (m) add(clean(m[1]) + ' có tính chất hoặc khả năng gì', clean(m[2]), s, 'Tính chất', 96);

    // Catch direct property facts such as "Cao su thiên nhiên có tính đàn hồi..."
    m = s.match(/^(.{2,100}?)\s+có\s+(.{5,360})[.!]?$/i);
    if (m && /(đàn hồi|tính dẻo|cứng|dai|bền|trong suốt|cách điện|cách nhiệt|chịu nhiệt|chống|không tan|tan trong|thấm|mài mòn|giữ nhiệt|mềm mại)/i.test(m[2])) {
      add(clean(m[1]) + ' có những tính chất nào', clean(m[2]), s, 'Tính chất', 90);
    }

    m = s.match(/^(.{2,100}?)\s+(?:gồm|bao gồm|được cấu tạo từ|được tạo từ|tạo từ|điều chế từ|được điều chế từ|tổng hợp từ)\s+(.{5,420})[.!]?$/i);
    if (m) {
      const left = clean(m[1]).replace(/\s+(được|có thể)$/i, '');
      add(left + ' được tạo từ những chất nào', clean(m[2]), s, 'Thành phần', 92);
    }

    m = s.match(/^(.{2,100}?)\s+(?:được dùng|dùng|được ứng dụng|ứng dụng)\s+(?:để|làm|trong)\s+(.{5,420})[.!]?$/i);
    if (m) add(clean(m[1]) + ' được dùng để làm gì', clean(m[2]), s, 'Ứng dụng', 88);

    const arrow = s.match(/^(.{3,260}?)\s*(?:→|⟶|⟹|--?>|=>)\s*(.{2,260})$/);
    if (arrow) add('Trong sơ đồ phản ứng sau, sản phẩm là gì? ' + clean(arrow[1]), clean(arrow[2]), s, 'Phản ứng', 98);

    const cloze = s.match(/^(.{2,110}?)\s+(?:là|gồm|bao gồm|được tạo từ|điều chế từ)\s+(.{5,220})[.!]?$/i);
    if (cloze) {
      const keyPhrase = clean(cloze[2]).split(/[,;()]|\s+(?:và|nhưng|đồng thời)\s+/i)[0];
      if (keyPhrase.length >= 4 && keyPhrase.length <= 100) {
        const hidden = s.replace(keyPhrase, '________');
        add('Điền vào chỗ trống: ' + hidden, keyPhrase, s, 'Điền khuyết', 65);
      }
    }

    m = s.match(/^(.{2,90}?)\s*[:：]\s*(.{12,400})$/);
    if (m && !/[?]$/.test(m[1])) add(clean(m[1]) + ': đặc điểm hoặc nội dung chính là gì', clean(m[2]), s, 'Ghi nhớ', 70);
  }

  // Generic cloze fallback for clearly capitalized terms in prose, still quoting the source.
  if (candidates.length < Math.min(5, count)) {
    for (const s of sentenceSegments) {
      if (candidates.length >= count * 2) break;
      if (s.length < 55 || s.length > 300 || !/[.!?]$/.test(s)) continue;
      const match = s.match(/\b([A-ZÀ-ỸĐ][\p{L}\d()-]{3,}(?:\s+[A-ZÀ-ỸĐ][\p{L}\d()-]{2,}){0,3})\b/u);
      if (match) {
        const term = match[1];
        add('Trong nội dung sau, thuật ngữ cần nhớ là gì? ' + s.replace(term, '________'), term, s, 'Điền khuyết', 45);
      }
    }
  }

  // Split joined prose paragraphs into separate sentences before generic cloze fallback
  // so each card tests one idea rather than an entire paragraph.
  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, count).map(({ score, ...card }) => card);
}

module.exports = { generateOfflineCards };
