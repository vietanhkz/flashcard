'use strict';

const QUESTION_PATTERNS = [
  { re: /^(?:tính chất vật lí|tính chất vật lý)\s+của\s+(.{2,100})\s*[:：]\s*(.{8,500})$/i, q: m => 'Tính chất vật lí của ' + m[1] + ' là gì?', a: m => m[2], tag: 'Tính chất vật lí', score: 120 },
  { re: /^tính chất hóa học\s+của\s+(.{2,100})\s*[:：]\s*(.{8,500})$/i, q: m => 'Tính chất hóa học của ' + m[1] + ' là gì?', a: m => m[2], tag: 'Tính chất hóa học', score: 120 },
  { re: /^(?:công thức|ctpt|công thức phân tử)\s+(?:của\s+)?(.{2,100}?)\s+(?:là|:)\s*(.{2,180})$/i, q: m => 'Công thức của ' + m[1] + ' là gì?', a: m => m[2], tag: 'Công thức', score: 118 },
  { re: /^monomer\s+(?:của\s+)?(.{2,100}?)\s+(?:là|gồm|:)\s*(.{3,180})$/i, q: m => 'Monomer của ' + m[1] + ' là gì?', a: m => m[2], tag: 'Monomer', score: 115 },
  { re: /^số oxi hóa của (.{2,100}?) trong (.{2,120}?) (?:là|bằng) (.{1,80})$/i, q: m => 'Số oxi hóa của ' + m[1] + ' trong ' + m[2] + ' là bao nhiêu?', a: m => m[3], tag: 'Số oxi hóa', score: 132 },
  { re: /^(.{2,110}?)\s+(?:có công thức(?: phân tử| hóa học)?|được viết là|được kí hiệu là|được ký hiệu là)\s+(.{2,160})$/i, q: m => 'Công thức hoặc kí hiệu của ' + m[1] + ' là gì?', a: m => m[2], tag: 'Công thức', score: 125 },
  { re: /^đơn vị(?: đo)?(?: của)?\s+(.{2,110}?)\s+(?:là|bằng)\s+(.{2,80})$/i, q: m => 'Đơn vị đo của ' + m[1] + ' là gì?', a: m => m[2], tag: 'Đơn vị', score: 120 },
  { re: /^(?:nhiệt độ nóng chảy|nhiệt độ sôi) của (.{2,110}?) (?:là|bằng) (.{2,80})$/i, q: m => 'Nhiệt độ ' + (m[0].toLocaleLowerCase('vi').startsWith('nhiệt độ sôi') ? 'sôi' : 'nóng chảy') + ' của ' + m[1] + ' là bao nhiêu?', a: m => m[2], tag: 'Tính chất vật lí', score: 112 },
  { re: /^(.{2,110}?)\s+(?:tan|hòa tan) trong (.{2,110})$/i, q: m => m[1] + ' tan trong môi trường nào?', a: m => m[2], tag: 'Tính chất', score: 92 },
    { re: /^(.{2,110}?)\s+(?:là|được gọi là|còn gọi là|có tên là)\s+(.{5,420})$/i, q: m => m[1] + ' là gì?', a: m => m[2], tag: 'Định nghĩa', score: 100 },
  { re: /^(.{2,100}?)\s+(?:có tính chất|có đặc điểm|đặc trưng bởi|có khả năng)\s+(.{5,420})$/i, q: m => m[1] + ' có tính chất hoặc đặc điểm gì?', a: m => m[2], tag: 'Tính chất', score: 98 },
  { re: /^(.{2,100}?)\s+có\s+(.{5,360})$/i, q: m => m[1] + ' có những tính chất nào?', a: m => m[2], tag: 'Tính chất', score: 88, only: /(đàn hồi|tính dẻo|cứng|dai|bền|trong suốt|cách điện|cách nhiệt|chịu nhiệt|chống|không tan|tan trong|thấm|mài mòn|giữ nhiệt|mềm mại|nhiệt độ|khối lượng riêng|nhiệt độ nóng chảy|độ tan)/i },
  { re: /^(.{2,100}?)\s+(?:gồm|bao gồm|được cấu tạo từ|được tạo từ|tạo từ|điều chế từ|được điều chế từ|tổng hợp từ)\s+(.{5,420})$/i, q: m => m[1] + ' được tạo thành từ những thành phần nào?', a: m => m[2], tag: 'Thành phần', score: 94 },
  { re: /^(.{2,100}?)\s+(?:được dùng|dùng|được ứng dụng|ứng dụng)\s+(?:để|làm|trong)\s+(.{5,420})$/i, q: m => m[1] + ' được dùng để làm gì?', a: m => m[2], tag: 'Ứng dụng', score: 86 },
  { re: /^(.{2,100}?)\s+(?:phản ứng|tham gia phản ứng)\s+(.{5,420})$/i, q: m => m[1] + ' tham gia phản ứng nào?', a: m => m[2], tag: 'Phản ứng', score: 82 },


];

function generateOfflineCards(rawText, subject = 'Kiến thức chung', requestedCount = 10) {
  const text = String(rawText || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').slice(0, 90000);
  const count = Math.min(60, Math.max(1, Number(requestedCount) || 10));
  if (text.trim().length < 40) throw new Error('Tài liệu quá ngắn. Hãy chọn tài liệu có nội dung văn bản hoặc ảnh rõ chữ.');

  const clean = value => String(value || '').replace(/\s+/g, ' ').replace(/^[\s•●▪◦\-–—*]+/, '').replace(/^\(?\d{1,3}[.)]\s*/, '').trim();
  const lines = text.split(/\n+/).map(clean).filter(line => {
    if (line.length < 12 || line.length > 1500) return false;
    if (/^(trang\s+\d+|remind\s*\||hành trình chinh phục|website:|pham van trong education|mục lục)$/i.test(line)) return false;
    if (/^[\d\s|•·–—-]+$/.test(line)) return false;
    return true;
  });

  const segments = [];
  let tableHeader = null;
  const tableLines = text.split(/\n+/).map(line => line.trim()).filter(line => line.length >= 12 && line.length <= 1500);
  for (const rawLine of tableLines) {
    const line = clean(rawLine);
    const cells = rawLine.split(/\t+|\s{3,}/).map(clean).filter(cell => cell.length >= 2);
    if (cells.length >= 2 && cells.length <= 6) {
      const isHeader = cells.some(cell => /^(chất|hợp chất|polymer|polime|monomer|đặc điểm|tính chất|ứng dụng|công thức|đơn vị|hiện tượng|điều chế|tên gọi)$/i.test(cell));
      if (isHeader) {
        tableHeader = cells;
      } else if (tableHeader && cells.length === tableHeader.length) {
        for (let i = 1; i < cells.length; i++) {
          if (tableHeader[i]) segments.push(tableHeader[i] + ' của ' + cells[0] + ': ' + cells[i]);
        }
      } else {
        tableHeader = null;
        for (let i = 0; i < cells.length - 1; i++) segments.push(cells[i] + ': ' + cells[i + 1]);
      }
    }
    const parts = line.split(/(?<=[.!?;])\s+(?=(?:[A-ZÀ-ỸĐ0-9•\-]|[a-zà-ỹđ]{2,}\s+(?:là|có|gồm|được)\b))/u).map(clean).filter(part => part.length >= 18);
    segments.push(...parts);
  }

  const candidates = [];
  const seen = new Set();
  function add(question, answer, source, tag, score) {
    question = clean(question).replace(/[.。!]+$/, '');
    if (!question.endsWith('?')) question += '?';
    answer = clean(answer).replace(/^(?:đáp án|trả lời)\s*[:：]\s*/i, '');
    source = clean(source);
    if (question.length < 9 || question.length > 240 || answer.length < 3 || answer.length > 900 || source.length < 18) return;
    if (/^(trang|hành trình chinh phục|remind|ví dụ|chú ý|lưu ý)\b/i.test(question)) return;
    const normalized = question.toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]+/gu, '');
    if (seen.has(normalized)) return;
    seen.add(normalized);
    candidates.push({ question, answer, tags: [subject || 'Kiến thức chung', tag || 'Ghi nhớ'], source, score });
  }

  for (const segment of segments) {
    const source = clean(segment);
    const s = source.replace(/^[\d.)]+\s*/, '');
    if (s.length < 18 || s.length > 1000) continue;

    let qa = s.match(/^(?:câu hỏi|q)\s*[:：]\s*(.{5,250}?)\s+(?:đáp án|trả lời|a)\s*[:：]\s*(.{3,600})$/i);
    if (qa) { add(qa[1], qa[2], s, 'Hỏi – đáp', 140); continue; }

    let colon = s.match(/^(.{2,120}?)\s*[:：]\s*(.{8,650})$/);
    if (colon) {
      const label = clean(colon[1]), body = clean(colon[2]);
      const monomer = label.match(/^monomer của (.{2,100})$/i);
      if (monomer) {
        add('Monomer của ' + monomer[1] + ' là gì?', body, s, 'Monomer', 126);
      } else if (/(tính chất|đặc điểm|ứng dụng|điều chế|thành phần|monomer|công thức|phản ứng|nhận biết|vai trò|khái niệm|định nghĩa|ví dụ)/i.test(label)) {
        add(label + ' gồm những gì?', body, s, 'Ghi nhớ', 105);
      } else if (!/[?]$/.test(label) && label.length <= 80) {
        add(label + ': nội dung cần nhớ là gì', body, s, 'Ghi nhớ', 70);
      }
    }

    for (const pattern of QUESTION_PATTERNS) {
      const match = s.match(pattern.re);
      if (match && (!pattern.only || pattern.only.test(match[2]))) {
        add(pattern.q(match), pattern.a(match), s, pattern.tag, pattern.score);
        break;
      }
    }

    const arrow = s.match(/^(.{3,320}?)\s*(?:→|⟶|⟹|--?>|=>)\s*(.{2,320})$/);
    if (arrow) add('Sản phẩm hoặc chiều biến đổi trong sơ đồ sau là gì? ' + clean(arrow[1]), clean(arrow[2]), s, 'Phản ứng', 116);

    const split = s.match(/^([A-ZÀ-ỸĐ][A-Za-zÀ-ỹĐđ0-9()\-– ]{1,70})\s*[–-]\s*(.{8,450})$/);
    if (split && /(polymer|polime|monomer|tơ|cao su|nhựa|chất dẻo|phản ứng|tính chất)/i.test(s)) {
      add(clean(split[1]) + ' có đặc điểm hoặc tên gọi nào cần nhớ?', clean(split[2]), s, 'Nhận diện', 78);
    }

    const definitional = s.match(/^(.{2,110}?)\s+(?:là|gồm|bao gồm|được tạo từ|điều chế từ)\s+(.{5,180})$/i);
    if (definitional) {
      const phrase = clean(definitional[2]).split(/[,;()]|\s+(?:và|nhưng|đồng thời)\s+/i)[0];
      if (phrase.length >= 4 && phrase.length <= 90) {
        add('Điền vào chỗ trống: ' + s.replace(phrase, '________'), phrase, s, 'Điền khuyết', 62);
      }
    }
  }

  if (!candidates.length) {
    for (const line of lines) {
      if (candidates.length >= count) break;
      if (line.length < 45 || line.length > 260) continue;
      const words = line.match(/[\p{L}\d][\p{L}\d-]{3,}/gu) || [];
      const term = words.sort((a, b) => b.length - a.length)[0];
      if (!term) continue;
      add('Điền từ còn thiếu trong nhận định sau: ' + line.replace(term, '________'), term, line, 'Điền khuyết', 45);
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, count).map(({ score, ...card }) => card);
}

module.exports = { generateOfflineCards };
