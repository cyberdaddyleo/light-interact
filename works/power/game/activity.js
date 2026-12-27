// 六枚虚拟月币依次入场，允许撤回与改价。只看偏好，完全不涉及真实货币。
import {data as d} from './content.js';
import {S,tally} from './score.js';
import {ink,accent,paper,card,cover,bigTitle,pill} from './style.js';
const cap=d.units,stones=['#82f4f8','#cfacff','#ff8ba7'];
function bid(u,i){
 S.since=u.t;S.just=i;
 if(S.bids.length===cap){
  // 出价已满时只展示藏品，玩家需先撤回最近的一枚才能改价。
  u.sound('tap');return;
 }
 S.bids.push(i);u.sound(S.bids.length===cap?'shimmer':'chime');
}
function undo(u){
 if(!S.bids.length)return;
 S.bids.pop();S.just=S.bids.length?S.bids[S.bids.length-1]:-1;
 S.since=u.t;u.sound('tap');
}
export function activity(u,feed){
 const n=S.bids.length,left=cap-n,done=S.phase!=='play',f=S.just<0?3:S.just;
 cover(u,f,324);
 const counts=tally(S.bids);
 bigTitle(u,d.title,371,42);
 const t=done?'成交记录已封存':left?'点藏品出价，每次投入一枚月币':'出价完毕，撤回后可以再分配';
 u.text(t,240,427,22,ink,600);
 for(let j=0;j<cap;j++){
  const x=83+j*63,on=j<left;
  u.circle(x,489,24,'#100d24',on?accent:'#725280',1.4);
  if(on)u.img('r3',x,489+Math.sin(u.t*2+j)*1.9,50);
  else u.ray(x,489,13,stones[S.bids[cap-1-j]],0,4,.49);
 }
 d.axes.forEach((name,i)=>{
  const x=7+i*158;
  const y=542+(u.down(x,531,149,222)?4:0),c=stones[i],Y=y+64;
  u.rect(x,y,150,207,14,card,i===f?c:'#655383',i===f?3.2:1.6);
  u.rect(x+6,y+6,138,195,9,null,c+'38',1.4);
  u.fog(x+75,Y,63,c+'61');
  u.img('r'+i,x+75,Y+Math.sin(u.t*1.82+i)*3,114);
  u.ink(name,x+75,y+139,23,ink,null);
  u.text(counts[i]+' 枚',x+75,y+177,22,c,900);
  if(!done)u.hit(x,531,150,227,()=>bid(u,i));
 });
 u.text(done?'本轮结果已揭晓':S.just>=0?['把最喜欢的一刻再多留一会','即刻抵达一个想去的地方','听见一句没能说出口的话'][S.just]:'你愿意为哪种能力出最高价？',240,790,20,accent,600);
 const enter=()=>{u.sound('tap');u.enter();};
 if(n&&!done)pill(u,7,827,150,108,'撤一枚',()=>undo(u),false,23);
 const x=n&&!done?168:7,W=473-x;
 if(feed)pill(u,x,827,W,108,done?'查看成交记录':left?'进入拍卖厅':'进场确认落槌',enter,true);
 else if(!left){
  pill(u,x,827,W,108,'确认落槌',()=>{S.phase='result';S.since=u.t;u.sound('gavel');},true);
  u.img('r4',x+45,875,64,0,-.23);
 }else{
  u.text('还可出价   '+left+' 枚',x+W/2,877,25,accent,800);
  u.line(x+12,911,x+W-12,911,accent+'4a',1.5);
 }
 u.text('月币只在本局有效',240,948,16,ink,500);
}
