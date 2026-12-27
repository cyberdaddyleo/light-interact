import {data as d} from './content.js';
import {S,tally} from './score.js';
import {ink,paper,accent,card,cta,onCta,cover,bigTitle,pill,drawImage} from './style.js';
const names=['窝家','探索','相聚'],tints=['#ffd593','#bbdfc6','#f6b294'];
function choose(u,n){
 if(S.phase!=='play')return;
 const index=S.just<0?S.bids.length:S.just;
 if(index>=8)return;
 if(!S.undo)S.undo=[];
 S.undo.push([index,S.bids[index]]);
 S.bids[index]=n;S.just=-1;S.since=u.t;
 u.sound(S.bids.length===8?'shimmer':'good');
}
function undo(u){
 if(S.just>=0)S.just=-1;
 else if(S.undo&&S.undo.length){
  const [i,last]=S.undo.pop();
  if(last===undefined)S.bids.pop();
  else S.bids[i]=last;
 }
 S.since=u.t;u.sound('tap');
}
export function activity(u,feed){
 const n=S.bids.length,i=S.just>=0?S.just:n,done=S.phase!=='play',left=8-n,select=S.just>=0;
 cover(u,select?S.bids[i]:n?S.bids[n-1]:3,229);
 bigTitle(u,d.title,282,39);
 const hint=done?'周末手账已经写好':select?'替换 '+(10+i)+':00，点下方活动换安排':n===8?'点时间格可改，或直接生成手账':'点下方活动，安排 '+(10+i)+':00 的一小时';
 u.text(hint,240,338,22,accent,700);
 for(let j=0;j<8;j++){
  const on=j<n,x=7+(j%4)*118,y=385+Math.floor(j/4)*111,t=S.bids[j];
  u.rect(x,y+4,110,101,14,'#cfbb94');
  u.rect(x,y,110,100,14,on?tints[t]:card,i===j?cta:'#e3d2ac',i===j?3.7:1.5);
  u.text((j+10)+':00',x+55,y+26,19,ink,700);
  u.ink(on?names[t]:i===j?'待选':'·',x+55,y+65,24,on||i===j?ink:'#cdb893',null);
  if(!done&&on)u.hit(x,y,110,105,()=>{S.just=S.just===j?-1:j;S.since=u.t;u.sound('tap');});
 }
 const counts=tally(S.bids);
 d.axes.forEach((name,j)=>{
  const x=7+158*j,y=618+(u.down(x,609,150,193)?4:0),on=!done&&(i<8);
  u.rect(x,y,150,182,14,on?tints[j]:card,ink+'46',1.5);
  drawImage(u,j,x+6,y+6,138,90);
  u.text(name,x+75,y+120,23,ink,800);
  u.text(counts[j]+' 小时',x+75,y+157,20,ink,600);
  if(on)u.hit(x,609,150,199,()=>choose(u,j));
 });
 if(n&&!done)pill(u,7,834,151,105,select?'取消改动':'撤一步',()=>undo(u),false,23);
 const x=n&&!done?172:7,W=473-x;
 if(feed)pill(u,x,834,W,105,done?'打开周末手账':left?'进店安排 8 小时':'进店确认行程',()=>{u.sound('tap');u.enter();},true);
 else if(!left&&!select){
  pill(u,x,834,W,105,'生成周末手账',()=>{S.phase='result';S.since=u.t;u.sound('shimmer');},true);
 }else{
  u.text(select?'选一个活动替换':'还剩 '+left+' 小时',x+W/2,884,24,ink,800);
 }
}
