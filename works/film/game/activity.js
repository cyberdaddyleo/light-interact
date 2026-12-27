import {data as d} from './content.js';
import {S,paired,color,select,permutation} from './score.js';
import {ink,paper,accent,cta,onCta,card,label,shadow,k,leaf,comic,cinema,ticket,sweet,island,radius,backdrop,cover,drawImage,progress,pill,ribbon,choice,stripe,bigTitle,heart} from './style.js';
const nouns={island:'开始登岛   /   共 9 题',crew:'看看我适合哪个岗位',animal:'出发，去找我的小动物',travel:'检票，开始旅行',film:'开拍我的电影',dessert:'调出我的招牌甜点',friends:'和老友轮流答',date:'两人一起写约会计划',duo:'开始双人挑战',color:'调出专属配色卡'};
const feedback={film:'camera',travel:'stamp',crew:'stamp',friends:'camera',date:'camera',duo:'camera'};
function undo(u){
 S.selections.pop();S.since=u.t;u.sound('tap');
}
function answer(u,n){
 S.since=u.t;select(n);
 u.sound(S.phase==='result'?'shimmer':S.phase==='handoff'?'good':feedback[k]||'tap');
}
function ticketCover(u,feed,caption){
 const i=S.selections.length;
 const idx=paired?Number(d.frames[0]):S.phase==='play'&&i?S.selections[0]:Number(d.frames[0]);
 cover(u,idx,368);
 const done=S.phase==='result'||S.phase==='review'||S.phase==='poster';
 const hand=S.phase==='handoff';
 stripe(u,414,d.english);
 bigTitle(u,hand?'交给下一位':done?d.cert+'已生成':d.title,482,43);
 const line1=hand?'第一位的答案已收好':done?'选好啦，留作今天的纪念':paired?(S.first.length?'第二位':'第一位')+'已答 '+i+' / '+d.questions.length+' 题':'进度   '+i+' / '+d.questions.length;
 const line2=hand?'两人都完成后，再一起逐题对照。':done?'进入可回看答案和完整结果卡。':paired?'选项会换个位置，答案只在最后揭晓。':d.teaser;
 u.text(line1,240,556,26,accent,800,'center',451);
 u.text(line2,240,611,23,ink,500,'center',456);
 if(!paired&&!done&&i===1&&S.phase==='play'){
  const a=S.selections[0];
  u.rect(12,664,456,132,radius,card,accent+'85',2);
  if(color){
   d.questions[0][a+1].split(',').forEach((v,j)=>u.rect(65+j*117,715,117,46,0,'#'+v));
   u.text('已选入你的私人色谱',240,690,20,accent,700);
  }else{
   u.text(d.token+'   /   01',240,697,20,accent,700);
   u.text(d.questions[0][a+1],240,747,27,label,800,'center',411);
  }
 }else if(hand||paired){
  u.rect(68,667,344,112,radius,card,accent+'5d',2);
  u.text('第一位',142,723,23,label,700);
  heart(u,240,720,18,accent);
  u.text('第二位',338,723,23,label,700);
 }else progress(u,Math.max(0,i-1),d.questions.length,714);
 ribbon(u,caption,()=>{u.sound('good');if(!feed){S.phase='play';S.since=u.t;}else u.enter();});
}
function heading(u,feed,i){
 const pair=paired?(S.first.length?'第二位':'第一位'):'';
 const sign=pair||d.english,order='0'+(i+1)+' / 0'+d.questions.length;
 const f=Number(d.frames[i]);
 cover(u,f,304);
 if(feed){
  if(island)bigTitle(u,d.title,358,45);
  else if(comic)bigTitle(u,d.title,351,46);
  else if(cinema){
   u.rect(10,336,18,18,9,'#ef5040');u.text('REC',40,344,19,accent,700,'left');
   u.ink(d.title,462,348,42,ink,null,0,0,341,900,'right');
  }else bigTitle(u,d.title,353,43);
  if(paired)u.text('第 1 位先答   /   每人 7 题',240,399,19,accent,700);
  else if(color)u.text('选择 9 组颜色，调出你的专属色谱',240,399,19,accent,700);
  else if(!island)u.text(d.english+'    /    9 题',240,399,17,accent,700);
  else progress(u,0,d.questions.length,405);
 }else{
  progress(u,i,d.questions.length,335);
  u.text(sign,18,381,21,accent,800,'left',250);
  u.text(order,462,381,22,accent,800,'right',150);
 }
 u.ink(d.questions[i][0],240,445,29,ink,null,0,0,461,800);
}
export function activity(u,feed){
 const i=S.selections.length;
 if(feed&&(i||S.first.length||S.phase!=='play')){
  const txt=S.phase==='play'?'继续第 '+(i+1)+' 题':S.phase==='handoff'?'第二位接着答':'查看结果卡';
  ticketCover(u,feed,txt);return;
 }
 if(S.phase==='handoff'){ticketCover(u,false,'我是第二位，开始答题');return;}
 heading(u,feed,i);
 const row=d.questions[i];
 permutation(i,S.first.length>0).forEach((n,j)=>choice(u,row[n+1],j,()=>answer(u,n),color));
 if(feed){
  ribbon(u,nouns[k],()=>{u.sound('tap');u.enter();});
 }else{
  if(i)pill(u,7,836,169,104,'上一题',()=>undo(u),false,24);
  const x=i?329:240;
  u.text(paired?'各自选，最后再对照':i===d.questions.length-1?'选好就能看到结果':'按你的直觉选一个',x,875,21,accent,700,'center',275);
  u.text('仅供趣味体验',x,913,16,ink,500);
 }
}
