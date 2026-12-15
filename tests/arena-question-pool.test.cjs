'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),pool=require('../app/arena-question-pool.js');
test('accepts only multiple-choice questions with answer in options and removes duplicates',()=>{const r=pool.normalizePool([{question:'2+2?',answer:'4',choices:['3','4','5','6']},{question:'Fill blank',answer:'word'},{question:'Same',answer:'A',choices:['A','B']},{question:'Same',answer:'B',choices:['A','B']}]);assert.equal(r.questions.length,2);assert.equal(r.rejected,2)});
test('parses JSON pools',()=>{const r=pool.parseFile(JSON.stringify({questions:[{id:'q1',question:'Capital?',answer:'Hanoi',choices:['Hanoi','Hue','Da Nang','Can Tho']}]}),'arena.json');assert.equal(r.questions[0].id,'q1')});
test('parses quoted CSV and excludes rows without options',()=>{const csv='question,choice1,choice2,choice3,choice4,answer\n"What is 2, plus 2?","3","4","5","6","4"\n"Name a color","","","","","Blue"';const r=pool.parseFile(csv,'arena.csv');assert.equal(r.questions.length,1);assert.equal(r.questions[0].question,'What is 2, plus 2?')});

test('parses Vietnamese CSV headers with accents and a UTF-8 BOM',()=>{const csv='\uFEFFCâu hỏi,Lựa chọn 1,Lựa chọn 2,Lựa chọn 3,Lựa chọn 4,Đáp án\n"Thủ đô Việt Nam?","Hà Nội","Huế","Đà Nẵng","Cần Thơ","Hà Nội"';const r=pool.parseFile(csv,'arena.csv');assert.equal(r.questions.length,1);assert.equal(r.questions[0].answer,'Hà Nội')});

test('rejects duplicate question IDs and selects only unused questions',()=>{const normalized=pool.normalizePool([{id:'same',question:'First',answer:'A',choices:['A','B']},{id:'same',question:'Second',answer:'B',choices:['A','B']},{id:'third',question:'Third',answer:'C',choices:['C','D']}]);assert.equal(normalized.questions.length,2);const picked=pool.selectUnusedQuestions(normalized.questions,['same'],5);assert.deepEqual(picked.map(q=>q.id),['third'])});

test('maps reordered Vietnamese CSV headers by their normalized names',()=>{const csv='Đáp án,Phương án B,Câu hỏi,Phương án A\n"Hà Nội","Huế","Thủ đô Việt Nam?","Hà Nội"';const r=pool.parseFile(csv,'arena.csv');assert.equal(r.questions.length,1);assert.deepEqual(r.questions[0].choices,['Hà Nội','Huế']);assert.equal(r.questions[0].answer,'Hà Nội')});

test('parses escaped quotes and line breaks inside quoted CSV fields',()=>{
 const csv='question,choice1,choice2,answer\r\n"Who said ""hello""?","A, one","B","A, one"\r\n"Question\ncontinued","True","False","True"';
 const r=pool.parseFile(csv,'arena.csv');
 assert.equal(r.questions.length,2);
 assert.equal(r.questions[0].question,'Who said "hello"?');
 assert.equal(r.questions[0].choices[0],'A, one');
 assert.equal(r.questions[1].question,'Question\ncontinued');
});

test('rejects malformed CSV quotes with a readable parser error',()=>{
 assert.throws(()=>pool.parseFile('question,choice1,choice2,answer\n"Unclosed,A,B,A','arena.csv'),/chưa được đóng/);
 assert.throws(()=>pool.parseFile('question,choice1,choice2,answer\nBad"quote,A,B,A','arena.csv'),/giữa một ô/);
 assert.throws(()=>pool.parseFile('question,choice1,choice2,answer\n"Closed"x,A,B,A','arena.csv'),/sau khi đóng ô/);
});

test('rejects duplicate headers after Vietnamese accent normalization',()=>{
 const csv='Câu hỏi,Phương án A,Phuong an A,Đáp án\nQ,A,B,A';
 assert.throws(()=>pool.parseFile(csv,'arena.csv'),/tên cột bị trùng sau khi chuẩn hóa/);
});
