(() => {
'use strict';
const MODE_MAP = Object.freeze({
  'select-correct': 'tf_multi',
  'select-wrong': 'tf_multi',
  'tf-matrix': 'tf_matrix',
  'tf_matrix': 'tf_matrix',
  'short-answer': 'short-answer',
  'tf-single': 'tf'
});
function normalizeMode(value) {
  const mode=String(value||'').trim();
  return MODE_MAP[mode]||mode||'mixed';
}
function cardMode(card) {
  if(!card||typeof card!=='object')return '';
  const preferred=String(card.preferredMode||'').trim();
  if(preferred)return normalizeMode(preferred);
  const type=String(card.questionType||'').trim();
  if(type)return normalizeMode(type);
  if(card.tfStatement)return 'tf';
  if(Array.isArray(card.statements)&&card.statements.length)return 'tf_multi';
  if(card.shortAnswer!=null)return 'short-answer';
  return '';
}
function statementRows(card) {
  const rows=Array.isArray(card?.statements)?card.statements:[];
  const truth=Array.isArray(card?.statementTruth)?card.statementTruth:[];
  return rows.map((entry,index)=>{
    const object=entry&&typeof entry==='object'&&!Array.isArray(entry);
    const text=String(object?entry.text:entry??'').trim();
    const stored=truth[index];
    const value=stored===true||stored===false?stored:
      object&&(entry.correct===true||entry.correct===false)?entry.correct:null;
    return {id:index,text,truth:value};
  }).filter(row=>row.text);
}
function shortAnswerCorrect(input,expected) {
  const left=String(input??'').trim().replace(/[−–—]/g,'-').replace(/,/g,'.');
  const right=String(expected??'').trim().replace(/[−–—]/g,'-').replace(/,/g,'.');
  if(!left||!right)return false;
  const a=Number(left),b=Number(right);
  if(Number.isFinite(a)&&Number.isFinite(b)){
    const tolerance=Math.max(1e-9,Math.abs(b)*1e-9);
    return Math.abs(a-b)<=tolerance;
  }
  const normalize=value=>value.normalize('NFC').toLocaleLowerCase('vi')
    .replace(/[đ]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/\s+/g,'').replace(/[^a-z0-9+\-./=*]/g,'');
  return normalize(left)===normalize(right);
}
if(typeof module!=='undefined'&&module.exports)module.exports={normalizeMode,cardMode,statementRows,shortAnswerCorrect};
else window.ReMindQuestionTypes={normalizeMode,cardMode,statementRows,shortAnswerCorrect};
})();