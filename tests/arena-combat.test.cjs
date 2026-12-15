'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const arena = require('../app/arena-combat.js');
const questionPool = require('../app/arena-question-pool.js');

test('correct answers damage enemies and claim their reward exactly once', () => {
  const state = arena.createState({ encounters: [{ id: 'slime', hp: 2, reward: { xp: 10, currency: 3 } }] });
  assert.equal(arena.answerTurn(state, { correct: true, playerDamage: 1 }).outcome, 'hit');
  const result = arena.answerTurn(state, { correct: true, playerDamage: 1 });
  assert.equal(result.outcome, 'enemy-defeated');
  assert.equal(state.status, 'wave-cleared');
  assert.equal(state.pendingRewards.length, 1);
  assert.equal(state.pendingRewards[0].xp, 10);
});

test('wrong answers miss and trigger an enemy counterattack', () => {
  const state = arena.createState({ encounters: [{ id: 'boss', hp: 10, isBoss: true }], playerHp: 20 });
  const result = arena.answerTurn(state, { correct: false, counterDamage: 7 });
  assert.equal(result.outcome, 'miss-countered');
  assert.equal(state.encounters[0].hp, 10);
  assert.equal(state.playerHp, 13);
  assert.equal(state.tempo, 0);
});

test('tempo surge spends the required amount and cannot spend on invalid effects', () => {
  const state = arena.createState({ encounters: [{ id: 'enemy', hp: 10 }] });
  state.tempo = 3;
  assert.deepEqual(arena.useSurge(state, 'cleanse-step'), { ok: false, reason: 'no-debuff' });
  assert.equal(state.tempo, 3);
  arena.addDebuff(state, { id: 'fog', requiredProgress: 2 });
  assert.equal(arena.useSurge(state, 'cleanse-step').ok, true);
  assert.equal(state.tempo, 0);
  assert.equal(state.debuffs[0].progress, 1);
});

test('cleansing a debuff grants one tempo and Spark tiers follow streak thresholds', () => {
  const state = arena.createState({ encounters: [{ id: 'enemy', hp: 20 }] });
  arena.addDebuff(state, { id: 'hourglass', requiredProgress: 1 });
  assert.equal(arena.cleanseProgress(state, 'hourglass').cleansed, true);
  assert.equal(state.tempo, 1);
  for (let i = 0; i < 6; i++) arena.answerTurn(state, { correct: true, playerDamage: 1 });
  assert.equal(state.sparkTier, 2);
  arena.answerTurn(state, { correct: false });
  assert.equal(state.sparkTier, 1);
});

test('Endless wave transition preserves player HP, earned rewards and cumulative stats', () => {
  const state = arena.createState({ encounters: [{ id: 'wave1', hp: 1, reward: { xp: 5 } }], playerHp: 75 });
  arena.answerTurn(state, { correct: true });
  assert.equal(state.status, 'wave-cleared');
  assert.equal(arena.beginNextWave(state, [{ id: 'wave2', hp: 3 }]), true);
  assert.equal(state.wave, 2);
  assert.equal(state.playerHp, 75);
  assert.equal(state.pendingRewards.length, 1);
  assert.equal(state.totalCorrect, 1);
  assert.equal(state.status, 'running');
});


test('equipment combat stats normalize invalid values and calculate attack, defense and health', () => {
  const stats = arena.normalizeEquipmentStats({ attack: 3.8, fire: 2, defense: 4, hp: 25, critical: 0.5, malformed: NaN });
  assert.deepEqual(stats, { attack: 3.8, defense: 4, fire: 2, hp: 25 });
  assert.equal(arena.resolveEquipmentDamage(2, stats), 7);
  assert.equal(arena.resolveCounterDamage(10, stats), 6);
  assert.equal(arena.resolveMaxHealth(100, stats), 125);
  assert.equal(arena.resolveCounterDamage(2, { defense: 9 }), 0);
  assert.equal(arena.resolveEquipmentDamage(1, { attack: -50 }), 1);
});

test('equipment stats default to neutral when no equipment is configured', () => {
  assert.deepEqual(arena.normalizeEquipmentStats(null), { attack: 0, defense: 0, fire: 0, hp: 0 });
  assert.equal(arena.resolveEquipmentDamage(2, null), 2);
  assert.equal(arena.resolveCounterDamage(10, null), 10);
  assert.equal(arena.resolveMaxHealth(100, null), 100);
});


test('consumes each answered question once and ends when the wave question pool is exhausted', () => {
  const state = arena.createState({ encounters: [{ id: 'enemy', hp: 5 }] });
  assert.deepEqual(arena.consumeQuestion(state, 2), { ok: true, exhausted: false, questionIndex: 1 });
  assert.deepEqual(arena.consumeQuestion(state, 2), { ok: true, exhausted: true, questionIndex: 2 });
  assert.equal(state.status, 'questions-exhausted');
  assert.equal(arena.consumeQuestion(state, 2).ok, false);
});

test('next wave resets the question cursor', () => {
  const state = arena.createState({ encounters: [{ id: 'one', hp: 1 }] });
  arena.answerTurn(state, { correct: true });
  assert.equal(arena.beginNextWave(state, [{ id: 'two', hp: 2 }]), true);
  assert.equal(state.questionIndex, 0);
});


test('question consumption migrates older saved combat states without a question cursor', () => {
  const state = arena.createState({ encounters: [{ id: 'one', hp: 1 }, { id: 'two', hp: 1 }] });
  delete state.questionIndex;
  state.enemyIndex = 1;
  assert.deepEqual(arena.consumeQuestion(state, 4), { ok: true, exhausted: false, questionIndex: 2 });
});


test('calculates enough unique questions to defeat four regular enemies and the multi-HP boss',()=>{assert.equal(arena.minimumWaveQuestions(1),7);assert.equal(arena.minimumWaveQuestions(2),8);assert.equal(arena.minimumWaveQuestions(3),8);assert.equal(arena.minimumWaveQuestions(4),9)});

test('data-driven encounters contain four distinct telegraphed monsters and a scaling boss',()=>{const first=arena.createArenaEncounters(1),next=arena.createArenaEncounters(4);assert.equal(first.length,5);assert.equal(first.filter(x=>!x.isBoss).length,4);assert.equal(first[4].isBoss,true);assert.equal(new Set(first.slice(0,4).map(x=>x.kind)).size,4);assert.ok(first.every(x=>x.attackName&&x.telegraph&&x.counterDamage>0));assert.equal(first[4].maxHp,6);assert.equal(next[4].maxHp,9);assert.equal(next[4].counterDamage,first[4].counterDamage)});
test('combat state preserves enemy telegraph and counterattack profile',()=>{const [enemy]=arena.createArenaEncounters(2),state=arena.createState({encounters:[enemy]});const current=arena.currentEnemy(state);assert.equal(current.kind,enemy.kind);assert.equal(current.attackName,enemy.attackName);assert.equal(current.telegraph,enemy.telegraph);assert.equal(current.counterDamage,enemy.counterDamage)});

test('enemy profile tuning preserves the existing reward and counterattack baselines',()=>{const first=arena.createArenaEncounters(1),later=arena.createArenaEncounters(5);assert.deepEqual(first.slice(0,4).map(x=>x.reward),later.slice(0,4).map(x=>x.reward));assert.ok(first.slice(0,4).every(x=>x.counterDamage===10));assert.equal(first[4].counterDamage,15);assert.equal(later[4].counterDamage,15)});

test('a perfect first-wave playthrough defeats four monsters and the multi-hit boss without reusing questions',()=>{const questions=questionPool.normalizePool(Array.from({length:10},(_,i)=>({id:'run-q'+i,question:'Question '+i,choices:['A','B'],answer:'A'}))).questions;const selected=questionPool.selectUnusedQuestions(questions,[],20),state=arena.createState({encounters:arena.createArenaEncounters(1)}),used=[];while(state.status==='running'){const question=selected[state.questionIndex],enemy=arena.currentEnemy(state);assert.ok(question,'a unique question must be available for every combat turn');used.push(question.id);arena.answerTurn(state,{correct:true,playerDamage:enemy.isBoss?2:1,counterDamage:enemy.counterDamage});if(state.status==='wave-cleared')state.questionIndex++;else assert.equal(arena.consumeQuestion(state,selected.length).ok,true)}assert.equal(state.status,'wave-cleared');assert.equal(state.defeated.length,5);assert.equal(used.length,7);assert.equal(new Set(used).size,used.length);assert.equal(state.pendingRewards.length,5);assert.equal(state.questionIndex,7)});
test('rejects duplicate encounter IDs so reward transaction IDs cannot collide within a wave', () => {
  assert.throws(() => arena.createState({ encounters: [
    { id: 'same-enemy', hp: 1, reward: { xp: 5 } },
    { id: 'same-enemy', hp: 1, reward: { xp: 9 } }
  ] }), /ID quái hoặc Boss trùng nhau/);
});
