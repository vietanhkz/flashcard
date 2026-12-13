'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const types=require('../app/question-types.js');

test('normalizes selected, matrix, short-answer and legacy TF modes',()=>{
 assert.equal(types.normalizeMode('select-correct'),'tf_multi');
 assert.equal(types.normalizeMode('select-wrong'),'tf_multi');
 assert.equal(types.normalizeMode('tf-matrix'),'tf_matrix');
 assert.equal(types.normalizeMode('short-answer'),'short-answer');
 assert.equal(types.normalizeMode('tf-single'),'tf');
 assert.equal(types.cardMode({questionType:'tf-matrix'}),'tf_matrix');
 assert.equal(types.cardMode({questionType:'short-answer'}),'short-answer');
 assert.equal(types.cardMode({preferredMode:'select-wrong'}),'tf_multi');
});

test('reads statements and truth keys from old and new card formats',()=>{
 const old=types.statementRows({statements:['A','B'],statementTruth:[true,false]});
 assert.deepEqual(old,[{id:0,text:'A',truth:true},{id:1,text:'B',truth:false}]);
 const modern=types.statementRows({statements:[{text:'A',correct:true},{text:'B',correct:false}]});
 assert.deepEqual(modern,[{id:0,text:'A',truth:true},{id:1,text:'B',truth:false}]);
 assert.equal(types.statementRows({statements:[{text:'A',correct:true},{text:'',correct:false}]}).length,1);
});

test('grades numeric short answers with decimal comma and scientific notation',()=>{
 assert.equal(types.shortAnswerCorrect('4,5','4.5'),true);
 assert.equal(types.shortAnswerCorrect('-2,25','-2.25'),true);
 assert.equal(types.shortAnswerCorrect('1e-3','0.001'),true);
 assert.equal(types.shortAnswerCorrect('4.6','4.5'),false);
 assert.equal(types.shortAnswerCorrect('','4.5'),false);
});

test('grades formula and text answers after Vietnamese normalization',()=>{
 assert.equal(types.shortAnswerCorrect('Anot','anot'),true);
 assert.equal(types.shortAnswerCorrect('Điện hóa','dien hoa'),true);
 assert.equal(types.shortAnswerCorrect('NaCl','NaOH'),false);
});
