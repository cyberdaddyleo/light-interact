import {printCard} from './press.js';
import {data as d} from './content.js';
import {S,paired,budget,color,report,reset} from './score.js';
import {ink,paper,accent,cta,onCta,card,label,shadow,k,leaf,comic,cinema,ticket,sweet,island,radius,backdrop,cover,drawImage,progress,pill,ribbon,choice,stripe,bigTitle,heart} from './style.js';
function scoreLine(u,r,y){
 if(paired){
  u.ink(r.hits+' / 7',74,y,31,ink,null,0,0,118,900);
  r.same.forEach((yes,n)=>{
   const x=165+n*46;
   u.circle(x,y,19,yes?cta:card,yes?cta:accent+'85',1.7);
   if(yes)heart(u,x,y,10,onCta);else u.text(n+1,x,y,18,label,700);
  });
  return;
 }
 if(color){
  r.colors.forEach((hex,n)=>{
   const x=8+n*93;
   u.rect(x,y-32,92,48,1,hex);
   u.text(hex,x+46,y+35,16,ink,600,'center',90);
  });
  return;
 }
 const nTotal=budget?d.units:d.questions.length;
 d.axes.forEach((name,n)=>{
  const x=9+n*158;
  u.text(name,x+4,y-14,20,ink,700,'left',99);
  u.text(r.counts[n]+(budget&&k==='time'?'h':''),x+136,y-15,22,accent,900,'right');
  u.rect(x+3,y+11,135,11,5,ink+'21');
  const width=135*r.counts[n]/nTotal;
  if(width)u.rect(x+3,y+11,width,11,5,accent);
 });
}
function prompt(r){
 if(!paired)return r.insight;
 const first=r.same.indexOf(true);
 if(first<0)return r.tip;
 return '都选了「'+d.questions[first][S.first[first]+1]+'」，把它写进下一次见面。';
}
export function poster(u,r,touch){
 printCard(u,r);
 if(touch){
  if(u.t-S.since<1.55){
   u.rect(88,15,304,46,23,'#17172bd6');
   u.text('可截图留念，轻触返回',240,37,20,'#fffce6',600);
  }
  u.hit(2,2,476,956,()=>{S.phase='result';S.since=-4;u.sound('tap');});
 }
}
function finished(u,r){
 cover(u,r.index,319);
 stripe(u,366,d.cert);
 bigTitle(u,r.name,422,44);
 u.text(r.title,240,479,24,accent,800,'center',456);
 u.wrap(r.desc,240,531,22.5,ink,445,33,600);
 scoreLine(u,r,635);
 u.rect(9,704,462,108,radius,card,accent+'5e',1.7);
 const blurb=prompt(r);u.wrap(blurb,240,blurb.length<19?758:740,22,label,416,34,600);
 const opts=[
  ['重测',()=>{reset();u.sound('tap');}],
  [paired?'对答案':color?'看色票':budget?'看明细':'看答案',()=>{S.inspect=0;S.phase='review';u.sound('tap');}],
  ['看图卡',()=>{S.phase='poster';S.since=u.t;u.sound('shimmer');}]
 ];
 opts.forEach(([t,fn],i)=>pill(u,7+i*158,835,150,101,t,fn,i===2,23));
 u.text('仅供娱乐，结果取决于本次选择',240,950,15.8,ink,500);
}
function review(u,r){
 const i=S.inspect,n=d.questions.length;
 const j=budget?i:S.selections[i],row=d.questions[i];
 const title=paired?'逐题对照':color?'原始色票':budget?'我的选择':'选择回看';
 const f=budget?i:color?j:Number(d.frames[i]);
 cover(u,f,279);
 stripe(u,320,title);
 if(budget){
  const t=k==='power',count=r.counts[i];
  bigTitle(u,d.axes[i],388,37);
  u.ink(count+(t?' 枚月币':' 小时'),240,465,43,accent,null);
  u.text((i+1)+' / 3',240,531,21,accent,700);
  const ids=S.bids.map((v,j)=>v===i?j+1:0).filter(Boolean);
  const timeText=ids.length?ids.map(x=>String(9+x)+':00').join('   '):'这次没有安排';
  u.wrap(t?(count?'占全部出价的 '+Math.round(100*count/6)+'%':'本轮没有出价'):timeText,240,590,24,ink,420,37,600);
  u.wrap(r.tip,240,712,22,ink,422,36,600);
 }else{
  u.text('第 '+(i+1)+' 题   /   共 '+n+' 题',240,375,21,accent,700);
  bigTitle(u,row[0],438,31);
  if(paired){
   for(let t=0;t<2;t++){
    const v=t?j:S.first[i],y=495+t*98;
    u.rect(8,y,464,82,radius,card,accent+'5a',2);
    u.text(t?'第二位':'第一位',62,y+40,19,accent,800);
    u.text(row[v+1],276,y+40,25,label,800,'center',338);
   }
   u.text(r.same[i]?'这道题想到一起了':'不同选择，也多一个话题',240,730,25,ink,800);
   u.text(d.axes[i]+'   /   '+(r.same[i]?'说说你们各自的理由':'轮流说说自己为什么选它'),240,783,20,accent,600,'center',450);
  }else if(color){
   row[j+1].split(',').forEach((v,l)=>{
    const x=10+l*155;
    u.rect(x,508,151,141,8,'#'+v);
    u.text('#'+v,x+75,688,22,ink,600);
   });
   u.text('这一组属于'+d.axes[j],240,765,24,accent,600);
  }else{
   u.rect(10,497,460,146,radius,card,accent+'6a',2);
   u.text('你选了',240,535,19,accent,700);
   u.ink(row[j+1],240,589,29,label,null,0,0,425,800);
   u.text(d.axes[j]+'   +1',240,697,26,accent,800);
   u.wrap(r.tip,240,754,22,ink,445,34,500);
  }
 }
 const len=budget?3:n;
 ['上一项','回结果','下一项'].forEach((text,l)=>pill(u,7+l*158,843,150,97,text,()=>{
  if(l===1)S.phase='result';
  else S.inspect=(i+len+l-1)%len;
  u.sound('tap');
 },l===1,23));
}
export function showResults(u){
 const r=report();
 if(S.phase==='poster')poster(u,r,true);
 else if(S.phase==='review')review(u,r);
 else finished(u,r);
}
