'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

test('FSRS-7 creates memory state and schedules later reviews from user ratings', async () => {
  const { DefaultScheduler, Rating, State } = await import('ts-fsrs');
  const scheduler = await DefaultScheduler({
    version: 'FSRS-7',
    desiredRetention: 0.9,
    enableShortTerm: true,
    learningSteps: ['1m', '10m'],
    relearningSteps: ['10m'],
    enableFuzz: false
  });
  const now = new Date('2026-12-11T05:00:00.000Z');
  const fresh = scheduler.newCard({ now });
  const easy = scheduler.review({ card: fresh, grade: Rating.Easy, now });
  const again = scheduler.review({ card: fresh, grade: Rating.Again, now });

  assert.ok(easy.card.stability > 0);
  assert.ok(easy.card.difficulty >= 1 && easy.card.difficulty <= 10);
  assert.ok(easy.card.dueAt instanceof Date);
  assert.ok(again.card.dueAt instanceof Date);
  assert.ok(easy.card.reps >= 1);
  assert.equal(again.card.state, State.Learning);
  assert.ok(again.card.scheduledDays < easy.card.scheduledDays);
  assert.notEqual(easy.card.dueAt.getTime(), again.card.dueAt.getTime());
});

test('FSRS card memory state can be serialized and restored for the next review', async () => {
  const { DefaultScheduler, Rating } = await import('ts-fsrs');
  const scheduler = await DefaultScheduler({ version: 'FSRS-7', enableFuzz: false });
  const now = new Date('2026-12-11T05:00:00.000Z');
  const fresh = scheduler.newCard({ now });
  const first = scheduler.review({ card: fresh, grade: Rating.Good, now });
  const saved = JSON.parse(JSON.stringify(first.card));
  saved.dueAt = new Date(saved.dueAt);
  if (saved.lastReviewAt) saved.lastReviewAt = new Date(saved.lastReviewAt);
  const second = scheduler.review({ card: saved, grade: Rating.Hard, now: new Date(now.getTime() + 86400000) });
  assert.ok(second.card.stability > 0);
  assert.ok(second.card.reps >= 2);
});
