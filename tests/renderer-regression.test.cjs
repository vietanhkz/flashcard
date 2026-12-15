'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const renderer=fs.readFileSync(path.join(root,'app/renderer.js'),'utf8');
const gamification=fs.readFileSync(path.join(root,'app/gamification.js'),'utf8');
const spiritSystem=fs.readFileSync(path.join(root,'app/spirit-system.js'),'utf8');
const html=fs.readFileSync(path.join(root,'app/index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'app/styles.css'),'utf8');
const main=fs.readFileSync(path.join(root,'electron/main.cjs'),'utf8');
const preload=fs.readFileSync(path.join(root,'electron/preload.cjs'),'utf8');

test('question type helper loads before renderer and startup still calls first render',()=>{
 assert.ok(html.indexOf('./question-types.js')<html.indexOf('./renderer.js'));
 assert.match(renderer,/window\.ReMindQuestionTypes\.cardMode\(getCurrentCard\(\)\)/);
 assert.match(renderer,/window\.ReMindQuestionTypes\.normalizeMode\(session\.mode\)/);
 assert.match(renderer,/\$\('#content'\)\.innerHTML=/);
});

test('all new question modes have renderer and grading paths',()=>{
 for(const mode of ['tf_multi','tf_matrix','short-answer']){
  assert.ok(renderer.includes("questionMode==='"+mode+"'"),'missing renderer '+mode);
  assert.ok(renderer.includes("q.mode==='"+mode+"'"),'missing grading '+mode);
 }
 assert.match(renderer,/function submitMatrixAnswer\(\)/);
 assert.match(renderer,/function submitMultiTfAnswer\(\)/);
});

test('timed questions start on render, show countdown, and lock timed-out answers as wrong',()=>{
 assert.match(renderer,/if\(!quizState&&questionDeadline===0\)startQuestionTimer\(\)/);
 assert.match(renderer,/id="question-countdown"/);
 assert.match(renderer,/answer==='__TIMEOUT__'.*isCorrect:false/s);
 assert.match(renderer,/function startQuestionTimer\(\)/);
 assert.match(renderer,/if\(p!=='study'\)clearQuestionTimer\(\)/);
});

test('Fire Spirit counts answered cards and protects a missed day only when a charm was used',()=>{
 assert.match(renderer,/session\.reviewed=\(Number\(session\.reviewed\)\|\|0\)\+1/);
 assert.match(renderer,/spirit\.recordStudyProgress\(f,\{questions:session\.reviewed,seconds:session\.activeSeconds\},now\(\)\)/);
 assert.match(spiritSystem,/progress\.questions=Math\.max\(0,num\(progress\.questions\)\)\+Math\.max\(0,Math\.floor\(num\(session\.questions\)\)\)/);
 assert.match(spiritSystem,/if\(missedDays>0&&f\.protectedNext\)/);
 assert.match(renderer,/data\.xp=\(Number\(data\.xp\)\|\|0\)\+bonusXp/);
});

test('structured import never invents an answer for a single true/false statement',()=>{
 assert.doesNotMatch(renderer,/correctAnswer:answer\|\|'Đúng'/);
 assert.match(renderer,/tfAnswer:answer,preferredMode:'tf'/);
 assert.match(renderer,/questionType==='tf-single'.*tfAnswer/s);
});

test('manual editor and sharing preserve the new question modes and keys',()=>{
 for(const mode of ['select-correct','select-wrong','tf-matrix','short-answer'])assert.ok(renderer.includes(mode));
 assert.match(renderer,/statementTruth:Array\.isArray\(item\.statementTruth\)\?item\.statementTruth\.slice\(0,12\)/);
 assert.match(renderer,/preferredMode==='tf'&&!\['Đúng','Sai'\]\.includes\(item\.tfAnswer\)/);
});

test('music deletion is wired from renderer through preload to a trusted IPC handler',()=>{
 assert.match(renderer,/window\.remindAPI\.deleteAudio\(\{id:track\.id\}\)/);
 assert.match(preload,/deleteAudio: payload => ipcRenderer\.invoke\('remind:delete-audio', payload\)/);
 assert.match(main,/ipcMain\.handle\('remind:delete-audio'/);
 assert.match(main,/assertTrustedSender\(event\)/);
});

test('new interface styles are present for timer, matrix, short answers and Fire Spirit progress',()=>{
 for(const selector of ['.question-countdown','.matrix-row','.short-answer-input','.fire-goal-progress','.fire-goal-track'])assert.ok(css.includes(selector),'missing CSS '+selector);
});

test('Fire Spirit reacts to correct, wrong and completed study sessions',()=>{assert.match(renderer,/data\.fireSpirit\.mood=correct===true\?'happy':'support'/);assert.match(renderer,/data-mood="'\+mood\+'"/);assert.match(renderer,/f\.mood=result\.achieved\?'happy':'support'/);assert.match(renderer,/spirit\.completeGoal\(f,preset,now\(\)\)/);assert.match(spiritSystem,/function completeGoal\(/);assert.match(css,/@keyframes spiritCheer/);assert.match(css,/@keyframes spiritEncourage/);assert.match(css,/@media\(prefers-reduced-motion:reduce\)/)});
test('Arena displays unique per-enemy telegraphs and real question progress during boss turns',()=>{assert.match(gamification,/enemy\.attackName\|\|'Đòn phản công'/);assert.match(gamification,/enemy\.telegraph\|\|'Quái đang chuẩn bị phản công\.'/);assert.match(gamification,/CÂU HỎI '\+\(c\.questionIndex\+1\)/);assert.match(gamification,/arenaMonsterArt\(enemy\)/);assert.match(css,/\.arena-telegraph/)});

test('Arena idle animations respect reduced-motion preferences',()=>{assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.arena-monster,\.arena-spirit-orb\{animation:none!important\}\}/)});
