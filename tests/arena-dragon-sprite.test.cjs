'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(root,'app/gamification.js'),'utf8');
const css=fs.readFileSync(path.join(root,'app/styles.css'),'utf8');
const html=fs.readFileSync(path.join(root,'app/index.html'),'utf8');
const animation=fs.readFileSync(path.join(root,'app/arena-dragon-sprite.js'),'utf8');

test('Arena Boss uses the uploaded Hỏa Long Thần sprite sheet',()=>{
  assert.match(game,/arena-dragon-sprite-stage/);
  assert.match(game,/arena-dragon-sprite/);
  assert.match(css,/Sprite%20H%E1%BB%8Fa%20Long%20Th%E1%BA%A7n%20phun%20l%E1%BB%ADa\.png/);
});
test('Dragon sprite maps Idle, Roar, Fire Breath and Recover rows',()=>{
  for(const state of ['idle','roar','fireBreath','recover']) assert.ok(animation.includes(state));
  for(const keyframe of ['remind-dragon-idle','remind-dragon-roar','remind-dragon-fire','remind-dragon-recover']) assert.ok(css.includes('@keyframes '+keyframe));
});
test('Arena combat classes trigger the corresponding dragon animation',()=>{
  assert.match(css,/\.arena-battle\.is-player-striking \.arena-dragon-sprite/);
  assert.match(css,/\.arena-battle\.is-countered \.arena-dragon-sprite/);
  assert.match(css,/\.arena-battle\.is-enemy-defeated \.arena-dragon-sprite/);
});
test('Dragon animation has reduced-motion fallback and is loaded locally',()=>{
  assert.match(css,/@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*arena-dragon-sprite[\s\S]*animation:\s*none/);
  assert.ok(html.includes('./arena-dragon-sprite.js'));
  assert.equal(animation.includes('https://'),false);
});
