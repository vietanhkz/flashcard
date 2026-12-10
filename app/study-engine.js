(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ReMindStudyEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function normalizeAnswer(value) {
    return String(value == null ? '' : value)
      .normalize('NFC')
      .toLocaleLowerCase('vi')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[−–—]/g, '-')
      .replace(/[^\p{L}\p{N}+\-./=]/gu, '')
      .replace(/\s+/g, '');
  }

  function shuffled(values) {
    const result = values.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function makeFalseAnswer(answer) {
    const pairs = [
      ['nhường electron', 'nhận electron'],
      ['nhận electron', 'nhường electron'],
      ['tăng số oxi hóa', 'giảm số oxi hóa'],
      ['giảm số oxi hóa', 'tăng số oxi hóa'],
      ['chất oxi hóa', 'chất khử'],
      ['chất khử', 'chất oxi hóa'],
      ['nóng chảy', 'đông đặc'],
      ['đông đặc', 'nóng chảy'],
      ['bay hơi', 'ngưng tụ'],
      ['ngưng tụ', 'bay hơi'],
      ['thăng hoa', 'ngưng tụ'],
      ['anot', 'catot'],
      ['catot', 'anot'],
      ['tăng nhiệt độ', 'giảm nhiệt độ'],
      ['giảm nhiệt độ', 'tăng nhiệt độ'],
      ['tăng áp suất', 'giảm áp suất'],
      ['giảm áp suất', 'tăng áp suất'],
      ['đồng biến', 'nghịch biến'],
      ['nghịch biến', 'đồng biến'],
      ['lớn hơn', 'nhỏ hơn'],
      ['nhỏ hơn', 'lớn hơn']
    ];
    const text = String(answer || '');
    for (const pair of pairs) {
      const index = text.toLocaleLowerCase('vi').indexOf(pair[0]);
      if (index >= 0) {
        return text.slice(0, index) + pair[1] + text.slice(index + pair[0].length);
      }
    }
    const number = text.match(/([−+\-]?\d+(?:[.,]\d+)?)/);
    if (number) {
      const value = Number(number[1].replace('−', '-').replace(',', '.'));
      if (Number.isFinite(value) && Math.abs(value) < 100000) {
        const changed = String(Number((value + (value < 0 ? -1 : 1)).toFixed(4)));
        const replacement = number[1].startsWith('−') ? changed.replace('-', '−') : changed;
        return text.slice(0, number.index) + replacement + text.slice(number.index + number[1].length);
      }
    }
    return null;
  }

  function makeMcq(card, cards) {
    const answer = String(card.answer || '').trim();
    const key = normalizeAnswer(answer);
    const sameDeck = cards.filter(other => other.id !== card.id && other.deckId === card.deckId);
    const rest = cards.filter(other => other.id !== card.id && other.deckId !== card.deckId);
    const pool = sameDeck.concat(rest);
    const distractors = [];
    const seen = new Set([key]);
    for (const other of pool) {
      const value = String(other.answer || '').trim();
      const normalized = normalizeAnswer(value);
      if (value.length < 2 || !normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      distractors.push(value);
      if (distractors.length === 3) break;
    }
    if (distractors.length < 1) return null;
    const options = [{ text: answer, correct: true }]
      .concat(distractors.map(text => ({ text, correct: false })));
    return {
      type: 'mcq',
      cardId: card.id,
      deckId: card.deckId,
      question: card.question,
      answer,
      source: card.source || '',
      imageData: card.imageData || '',
      tags: Array.isArray(card.tags) ? card.tags : [],
      options: shuffled(options)
    };
  }

  function makeFill(card) {
    return {
      type: 'fill',
      cardId: card.id,
      deckId: card.deckId,
      question: card.question,
      answer: String(card.answer || '').trim(),
      source: card.source || '',
      imageData: card.imageData || '',
      tags: Array.isArray(card.tags) ? card.tags : []
    };
  }

  function makeTrueFalse(card, forceFalse) {
    const answer = String(card.answer || '').trim();
    const falseAnswer = makeFalseAnswer(answer);
    const isTrue = forceFalse ? false : true;
    if (forceFalse && !falseAnswer) return null;
    return {
      type: 'tf',
      cardId: card.id,
      deckId: card.deckId,
      question: card.question,
      statementAnswer: forceFalse ? falseAnswer : answer,
      answer,
      isTrue,
      source: card.source || '',
      imageData: card.imageData || '',
      tags: Array.isArray(card.tags) ? card.tags : []
    };
  }

  function buildPracticeSession(cards, mode, count, shuffleOrder) {
    const source = Array.isArray(cards) ? cards.filter(card =>
      card && String(card.question || '').trim() && String(card.answer || '').trim()
    ) : [];
    const limit = Math.min(100, Math.max(1, Number(count) || 20));
    const order = shuffleOrder === false ? source.slice() : shuffled(source);
    const items = [];

    for (const card of order) {
      if (items.length >= limit) break;
      let item;
      let chosenMode = mode || 'flashcard';
      if (chosenMode === 'mixed') {
        const available = ['flashcard', 'fill', 'tf'];
        if (source.length >= 2) available.push('mcq');
        chosenMode = available[Math.floor(Math.random() * available.length)];
      }
      if (chosenMode === 'mcq') {
        item = makeMcq(card, source);
        if (!item) item = makeFill(card);
      } else if (chosenMode === 'fill') {
        item = makeFill(card);
      } else if (chosenMode === 'tf') {
        const trueItem = makeTrueFalse(card, false);
        const falseItem = makeTrueFalse(card, true);
        if (falseItem && Math.random() > 0.5) item = falseItem;
        else item = trueItem;
      } else {
        item = {
          type: 'flashcard',
          cardId: card.id,
          deckId: card.deckId,
          question: card.question,
          answer: String(card.answer || '').trim(),
          source: card.source || '',
          imageData: card.imageData || '',
          tags: Array.isArray(card.tags) ? card.tags : []
        };
      }
      items.push(item);
    }

    if (mode === 'tf') {
      const withFalseVariants = [];
      for (const card of order) {
        if (withFalseVariants.length >= limit) break;
        const trueItem = makeTrueFalse(card, false);
        const falseItem = makeTrueFalse(card, true);
        if (falseItem && Math.random() > 0.5) withFalseVariants.push(falseItem);
        else withFalseVariants.push(trueItem);
      }
      return withFalseVariants;
    }
    return items;
  }

  function checkAnswer(item, response) {
    if (!item) return false;
    if (item.type === 'tf') return typeof response === 'boolean' && response === item.isTrue;
    if (item.type === 'mcq') {
      const choice = typeof response === 'number'
        ? (item.options || [])[response]
        : (item.options || []).find(option => option.text === response);
      return Boolean(choice && choice.correct);
    }
    if (item.type === 'fill') {
      const expected = normalizeAnswer(item.answer);
      const submitted = normalizeAnswer(response);
      if (!expected || !submitted) return false;
      const aliases = String(item.answer || '').split(/\s*(?:\||;|\/)\s*/).map(normalizeAnswer);
      return submitted === expected || aliases.includes(submitted);
    }
    return false;
  }

  return { normalizeAnswer, makeFalseAnswer, buildPracticeSession, checkAnswer };
});
