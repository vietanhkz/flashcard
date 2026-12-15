'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(typeof window!=='undefined')window.ReMindSpiritUtils=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const SPECIES={'Mèo lửa':'cat','Chó lửa':'dog','Rồng lửa':'dragon','Phượng hoàng lửa':'phoenix'};
 const STAGES=[{id:1,key:'ember',name:'Đốm lửa'},{id:2,key:'cub',name:'Ấu niên'},{id:3,key:'teen',name:'Thiếu niên'},{id:4,key:'adult',name:'Trưởng thành'}];
 const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
 const stageFromStreak=n=>{const x=Math.max(0,num(n));return x>=30?4:x>=10?3:x>=3?2:1};
 const stageInfo=n=>STAGES[Math.max(1,Math.min(4,Math.floor(num(n,1))))-1];
 const speciesKey=s=>SPECIES[String(s||'Mèo lửa')]||'cat';
 const artPath=(s,n)=>{const key=speciesKey(s),stage=stageInfo(n).id,id='spirit.'+key+'.'+stage,manager=typeof globalThis!=='undefined'?globalThis.ReMindAssets:null;return manager?manager.resolve(id):'./assets/spirits/'+key+'-stage-'+stage+'.svg'};
 function recordForm(f,at=Date.now()){
  if(!f)return null;f.collection=Array.isArray(f.collection)?f.collection:[];
  const stage=stageFromStreak(f.streak),species=SPECIES[f.pet?.species]?f.pet.species:'Mèo lửa',formId=speciesKey(species)+'-'+stage;
  let item=f.collection.find(x=>x&&x.formId===formId);
  if(!item){item={formId,species,stage,name:String(f.pet?.name||'Đốm lửa'),unlockedAt:num(at)};f.collection.push(item);}
  else Object.assign(item,{species,stage,name:String(f.pet?.name||item.name||'Đốm lửa')});
  if(f.pet)f.pet.stage=stageInfo(stage).key;
  return item;
 }
 function normalize(src){
  const f=Object.assign({},src&&typeof src==='object'?src:{});
  f.pet=Object.assign({name:'Đốm lửa',species:'Mèo lửa'},f.pet&&typeof f.pet==='object'?f.pet:{});
  if(!SPECIES[f.pet.species])f.pet.species='Mèo lửa';
  f.pet.name=String(f.pet.name||'Đốm lửa').trim().slice(0,24)||'Đốm lửa';
  f.streak=Math.max(0,num(f.streak));f.bestStreak=Math.max(f.streak,num(f.bestStreak));f.coins=Math.max(0,num(f.coins));
  f.goalPreset=['light','medium','hard','deep'].includes(f.goalPreset)?f.goalPreset:'medium';
  f.inventory=Object.assign({fireCharm:0,phoenixFeather:0,reviveHeart:0},f.inventory&&typeof f.inventory==='object'?f.inventory:{});
  Object.keys(f.inventory).forEach(k=>f.inventory[k]=Math.max(0,num(f.inventory[k])));
  f.dailyProgress=Object.assign({date:'',questions:0,seconds:0},f.dailyProgress&&typeof f.dailyProgress==='object'?f.dailyProgress:{});
  f.dailyProgress.questions=Math.max(0,num(f.dailyProgress.questions));f.dailyProgress.seconds=Math.max(0,num(f.dailyProgress.seconds));
  const seen=new Set();
  f.collection=(Array.isArray(f.collection)?f.collection:[]).map((v,i)=>{
   const x=typeof v==='string'?{species:v}:Object.assign({},v&&typeof v==='object'?v:{});
   if(!SPECIES[x.species])x.species=f.pet.species;
   x.name=String(x.name||f.pet.name||'Đốm lửa').slice(0,24);
   x.stage=stageInfo(x.stage||stageFromStreak(x.streak||f.streak)).id;
   x.formId=x.formId||speciesKey(x.species)+'-'+x.stage;
   x.unlockedAt=num(x.unlockedAt,i);
   if(seen.has(x.formId))return null;seen.add(x.formId);return x;
  }).filter(Boolean);
  f.memorials=(Array.isArray(f.memorials)?f.memorials:[]).map((v,i)=>{
   const x=Object.assign({},v&&typeof v==='object'?v:{});
   if(!SPECIES[x.species])x.species=f.pet.species;
   x.name=String(x.name||f.pet.name||'Đốm lửa').slice(0,24);
   x.streak=Math.max(0,num(x.streak));x.stage=stageInfo(x.stage||stageFromStreak(x.streak)).id;
   x.endedAt=num(x.endedAt,x.memorializedAt||i);
   x.status=x.revivedAt?'revived':(x.status||'waiting');
   x.memorialId=x.memorialId||'memorial-'+x.endedAt+'-'+i;
   return x;
  });
  f.protectedNext=!!f.protectedNext;f.xpBoostNext=!!f.xpBoostNext;f.mood=['idle','happy','support'].includes(f.mood)?f.mood:'idle';f.moodUntil=Math.max(0,num(f.moodUntil));
  recordForm(f);return f;
 }
 function todayKey(at){return new Date(at).toLocaleDateString('en-CA')}
 function recordStudyProgress(f,session={},at=Date.now()){
  if(!f)return null;
  const key=todayKey(at),current=f.dailyProgress&&typeof f.dailyProgress==='object'?f.dailyProgress:{};
  const progress=current.date===key?current:{date:key,questions:0,seconds:0};
  progress.questions=Math.max(0,num(progress.questions))+Math.max(0,Math.floor(num(session.questions)));
  progress.seconds=Math.max(0,num(progress.seconds))+Math.max(0,Math.floor(num(session.seconds)));
  f.dailyProgress=progress;return progress;
 }
 function completeGoal(f,goal={},at=Date.now()){
  if(!f)return{achieved:false,completed:false,bonusXp:0,coinsAwarded:0,missedDays:0};
  const progress=f.dailyProgress||{questions:0,seconds:0},requiredQuestions=Math.max(0,num(goal.questions,20)),requiredSeconds=Math.max(0,num(goal.minutes,30))*60;
  const achieved=num(progress.questions)>=requiredQuestions||num(progress.seconds)>=requiredSeconds,key=todayKey(at);
  if(!achieved||f.lastGoalDate===key)return{achieved,completed:false,bonusXp:0,coinsAwarded:0,missedDays:0};
  let missedDays=0;
  if(f.lastGoalDate){
   const previous=Date.parse(String(f.lastGoalDate)+'T00:00:00'),current=Date.parse(key+'T00:00:00');
   if(Number.isFinite(previous)&&Number.isFinite(current))missedDays=Math.max(0,Math.round((current-previous)/86400000)-1);
  }
  if(missedDays>0&&f.protectedNext){f.protectedNext=false;missedDays--;}
  if(missedDays>0){memorialize(f,at);f.streak=0;}
  f.streak=Math.max(0,num(f.streak))+1;f.bestStreak=Math.max(f.streak,num(f.bestStreak));f.lastGoalDate=key;
  const bonusXp=(25+Math.min(50,Math.max(0,num(progress.questions))))*(f.xpBoostNext?2:1);
  f.xpBoostNext=false;f.coins=Math.max(0,num(f.coins))+10;
  recordForm(f,at);
  return{achieved:true,completed:true,bonusXp,coinsAwarded:10,streak:f.streak,missedDays};
 }
 function selectSpecies(f,s,at=Date.now()){if(!f||!SPECIES[s])return false;f.pet=Object.assign({},f.pet||{},{species:s});recordForm(f,at);return true;}
 function memorialize(f,at=Date.now()){
  if(!f||num(f.streak)<=0)return null;
  f.memorials=Array.isArray(f.memorials)?f.memorials:[];
  const item={memorialId:'memorial-'+num(at)+'-'+speciesKey(f.pet?.species),name:String(f.pet?.name||'Đốm lửa'),species:SPECIES[f.pet?.species]?f.pet.species:'Mèo lửa',stage:stageFromStreak(f.streak),streak:Math.max(0,num(f.streak)),endedAt:num(at),status:'waiting'};
  f.memorials.push(item);if(f.memorials.length>100)f.memorials=f.memorials.slice(-100);return item;
 }
 const pendingMemorials=f=>(Array.isArray(f?.memorials)?f.memorials:[]).filter(x=>x&&x.status!=='revived'&&!x.revivedAt);
 function reviveLatest(f,at=Date.now()){
  const pending=pendingMemorials(f);if(!pending.length)return null;
  const item=pending[pending.length-1];item.status='revived';item.revivedAt=num(at);
  f.pet=Object.assign({},f.pet||{},{name:item.name,species:item.species,stage:'ember'});
  f.streak=0;f.dailyProgress={date:'',questions:0,seconds:0};f.lastGoalDate='';recordForm(f,at);return item;
 }
 return{SPECIES,STAGES,stageFromStreak,stageInfo,speciesKey,artPath,normalize,recordForm,recordStudyProgress,completeGoal,selectSpecies,memorialize,pendingMemorials,reviveLatest};
});