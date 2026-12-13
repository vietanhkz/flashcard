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
const TYPE_LABELS = Object.freeze({
  flashcard: 'Flashcard',
  mcq: 'Trắc nghiệm',
  cloze: 'Điền khuyết',
  tf: 'Đúng / Sai',
  tf_multi: 'Đúng / Sai nhiều ý',
  tf_matrix: 'Đúng / Sai từng ý',
  'short-answer': 'Trả lời ngắn',
  'image-occlusion': 'Image Occlusion'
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
  return 'flashcard';
}
function cardType(card) {
  if(card?.occlusion || (Array.isArray(card?.tags)&&card.tags.some(tag=>/image\s*occlusion/i.test(String(tag))))) return 'image-occlusion';
  const mode=cardMode(card);
  return Object.prototype.hasOwnProperty.call(TYPE_LABELS,mode)?mode:'flashcard';
}
function cardTypeLabel(cardOrType) {
  const type=typeof cardOrType==='string'?cardOrType:cardType(cardOrType);
  return TYPE_LABELS[type]||TYPE_LABELS.flashcard;
}
function normalizeSearch(value) {
  return String(value??'').normalize('NFC').toLocaleLowerCase('vi')
    .replace(/[đ]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/\s+/g,' ').trim();
}
function searchableText(card) {
  const statements=Array.isArray(card?.statements)?card.statements.map(item=>
    item&&typeof item==='object'?item.text:item
  ): [];
  const choices=Array.isArray(card?.choices)?card.choices:[];
  return normalizeSearch([
    card?.question,card?.answer,card?.tfStatement,card?.tfAnswer,card?.clozeText,
    card?.chapter,...(Array.isArray(card?.tags)?card.tags:[]),...statements,...choices
  ].filter(value=>value!=null).join(' '));
}
function filterCards(cards, filters={}) {
  const deckId=filters.deckId??'all';
  const type=filters.type??'all';
  const query=normalizeSearch(filters.query||'');
  return (Array.isArray(cards)?cards:[]).filter(card=>{
    if(deckId!=='all'&&card?.deckId!==deckId)return false;
    if(type!=='all'&&cardType(card)!==type)return false;
    if(query&&!searchableText(card).includes(query))return false;
    return true;
  });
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
if(typeof module!=='undefined'&&module.exports)module.exports={normalizeMode,cardMode,cardType,cardTypeLabel,normalizeSearch,searchableText,filterCards,statementRows,shortAnswerCorrect};
else window.ReMindQuestionTypes={normalizeMode,cardMode,cardType,cardTypeLabel,normalizeSearch,searchableText,filterCards,statementRows,shortAnswerCorrect};
})();