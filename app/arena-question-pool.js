'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(typeof window!=='undefined')window.ReMindArenaQuestionPool=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
function normalizeQuestion(item,index=0){if(!item||typeof item!=='object'||Array.isArray(item))return null;const question=String(item.question??item.prompt??'').trim(),answer=String(item.answer??item.correctAnswer??item.correct??'').trim(),raw=Array.isArray(item.choices)?item.choices:Array.isArray(item.options)?item.options:[],key=x=>String(x??'').normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim(),choices=[...new Map(raw.map(x=>String(x??'').trim()).filter(Boolean).map(x=>[key(x),x])).values()].slice(0,4);if(!question||!answer||choices.length<2||!choices.some(x=>key(x)===key(answer)))return null;return{id:String(item.id||'arena-question-'+(index+1)),question,answer,choices}}
function normalizePool(items){const questions=[],seen=new Set(),seenIds=new Set();let rejected=0;(Array.isArray(items)?items:[]).forEach((item,index)=>{const q=normalizeQuestion(item,index);if(!q){rejected++;return}const key=q.question.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim(),id=String(q.id);if(seen.has(key)||seenIds.has(id)){rejected++;return}seen.add(key);seenIds.add(id);questions.push(q)});return{questions,rejected}}
function selectUnusedQuestions(items,usedIds,limit=5){const used=new Set((Array.isArray(usedIds)?usedIds:[]).map(String)),count=Math.max(0,Math.floor(Number(limit)||0));return(Array.isArray(items)?items:[]).filter(item=>item&&item.id!=null&&!used.has(String(item.id))).slice(0,count)}
function parseCsv(text){
 const input=String(text),rows=[];
 let row=[],cell='',quoted=false,afterQuote=false;
 const pushCell=()=>{row.push(cell);cell='';afterQuote=false};
 const pushRow=()=>{pushCell();if(row.some(value=>String(value).trim()))rows.push(row);row=[]};
 for(let i=0;i<input.length;i++){
  const ch=input[i];
  if(quoted){
   if(ch==='"'){
    if(input[i+1]==='"'){cell+='"';i++}
    else{quoted=false;afterQuote=true}
   }else cell+=ch;
   continue;
  }
  if(afterQuote){
   if(ch===',' ){pushCell();continue}
   if(ch==='\n'||ch==='\r'){if(ch==='\r'&&input[i+1]==='\n')i++;pushRow();continue}
   if(ch===' '||ch==='\t')continue;
   throw new SyntaxError('CSV không hợp lệ: có ký tự nằm ngoài dấu ngoặc kép sau khi đóng ô.');
  }
  if(ch==='"'){
   if(cell.length!==0)throw new SyntaxError('CSV không hợp lệ: dấu ngoặc kép xuất hiện giữa một ô không được đặt trong ngoặc.');
   quoted=true;continue;
  }
  if(ch===','){pushCell();continue}
  if(ch==='\n'||ch==='\r'){if(ch==='\r'&&input[i+1]==='\n')i++;pushRow();continue}
  cell+=ch;
 }
 if(quoted)throw new SyntaxError('CSV không hợp lệ: ô có dấu ngoặc kép chưa được đóng.');
 if(cell.length||row.length||afterQuote)pushRow();
 if(rows.length<2)return[];
 const norm=s=>String(s).replace(/^\uFEFF/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/[^a-z0-9]/g,'');
 const headers=rows.shift().map(norm);
 if(new Set(headers).size!==headers.length)throw new SyntaxError('CSV không hợp lệ: tên cột bị trùng sau khi chuẩn hóa.');
 const find=(r,names,fallback)=>{for(const n of names){const i=headers.indexOf(n);if(i>=0)return r[i]??''}return r[fallback]??''};
 return rows.map((r,i)=>({id:'arena-csv-'+(i+1),question:find(r,['question','prompt','cauhoi','noidungcauhoi'],0),choices:[find(r,['choice1','option1','optiona','luachon1','phuongan1','phuongana','a'],1),find(r,['choice2','option2','optionb','luachon2','phuongan2','phuonganb','b'],2),find(r,['choice3','option3','optionc','luachon3','phuongan3','phuonganc','c'],3),find(r,['choice4','option4','optiond','luachon4','phuongan4','phuongand','d'],4)],answer:find(r,['answer','correctanswer','correct','dapan','dapandung','dapanchinhxac'],5)}));
}
function parseFile(text,filename=''){const source=String(text).trim(),json=/\.json$/i.test(filename)||source.startsWith('[')||source.startsWith('{');const parsed=json?JSON.parse(source):parseCsv(source),rows=Array.isArray(parsed)?parsed:Array.isArray(parsed.questions)?parsed.questions:[],result=normalizePool(rows);return{...result,total:rows.length}}
return{normalizeQuestion,normalizePool,selectUnusedQuestions,parseCsv,parseFile}
});
