import {places,all,options} from './dictionary.js';
const nest=()=>({id:0,right:0,incorrect:[],index:0,review:false,mode:'quiz',answer:-1,recheck:[],tick:-8});
let s=nest();
const green=edition.palette[0],navy=edition.palette[1],cream=edition.palette[2],leaf=edition.palette[3],brown='#805231',yellow=edition.palette[4],red='#a53a27';
function paper(u){
 u.fill('#deebc8');
 for(let i=-18;i<=35;i++)u.line(u.left,i*43,u.right,i*43,'#2a75530e',1.3);
 for(let j=0;j<16;j++){
  const left=j%2===0;
  const x=left?u.left+7:u.right-7,y=u.top+(u.bottom-u.top)*Math.floor(j/2)/7;
  u.ellipse(x,y,24,68,left?'#97be5966':'#90ae5273',left?.57:-.55);
  u.ellipse(x,y+61,26,57,'#53994f49',left?-.47:.46);
  if(j%3===0)u.img('fl'+(j%7),x,y+67,85);
 }
}
function button(u,x,y,w,h,txt,cb,fill=green,fg=cream,size=28){
 const z=u.down(x-w/2,y-h/2,w,h)?4:0,v=y+z;
 u.rect(x-w/2,v-h/2+10,w,h-14,23,'#304d2b39');
 u.rect(x-w/2,v-h/2+4,w,h-14,23,fill,fill===cream?'#cdcf92':green,2);
 u.text(txt,x,v-3,size,fg,800,'center',w-16);
 u.hit(x-w/2,y-h/2,w,h,cb);
}
function prepare(u,id){
 s.id=id;s.answer=-1;s.tick=-6;u.sound('tap');
}
function pick(u,id){
 if(s.answer!==-1)return;
 const right=id===s.id;s.answer=id;s.tick=u.t;s.mode='quiz';
 if(!s.review){
  if(right)s.right++;else s.incorrect.push(s.id);
 }else if(!right)s.recheck.push(s.id);
 u.sound(right?'flowers':'bad');
}
function advance(u){
 if(s.review){
  if(++s.index<s.incorrect.length)prepare(u,s.incorrect[s.index]);
  else {s.incorrect=s.recheck;s.recheck=[];s.mode='score';u.sound(s.incorrect.length?'good':'win');}
 }else if((s.id+1)%6===0){
  s.mode='score';u.record(s.id+1);u.sound('win');
 }else prepare(u,s.id+1);
}
function photo(u,j,x,y,w){
 u.rect(x-9,y-6,w+18,w+23,6,'#446c3935');
 u.rect(x-9,y-9,w+18,w+18,6,cream,'#d4c695',1.9);
 u.photo('book',x,y,w,w,.5,.5,j,2,2,1.012);
 for(let k of [0,1]){
  const c=u.ctx;c.save();c.translate(x+(k?w-20:22),y);c.rotate(k?.31:-.31);
  u.rect(-36,-9,72,18,2,'#ffdc86da');
  for(let i=-2;i<=2;i++)u.line(i*12,-9,i*12-9,9,'#daca703c',5);
  c.restore();
 }
}
function quiz(u,feed){
 const id=s.id,j=Math.floor(id/6),[word,zh,X,Y,r,phrase,desc]=all[id];
 const done=s.answer>=0,ok=s.answer===id;
 u.img('fl0',54,44,74,0,-.2);u.img('fl2',425,43,77,0,.3);
 u.ink(feed?'单词小花园':s.review?'错词再练':places[j],240,38,36,green,cream,6,4,307);
 const title=s.review?'第 '+(s.index+1)+' / '+s.incorrect.length+' 题':'故事 0'+(j+1)+'   /   '+(id%6+1)+' of 6';
 u.text(title,240,83,19,'#455d32',800);
 photo(u,j,43,123,394);
 const cx=43+X*394,cy=123+Y*394,radius=r*394+1.88*Math.cos(u.t*4);
 u.circle(cx,cy,radius,null,'#213f2aab',8);
 u.circle(cx,cy,radius,null,done&&ok?'#92ff92':'#fff06a',4.6);
 u.ray(cx+radius*.749,cy+radius*.69,11,'#fffad3',.12);
 u.rect(10,545,460,124,28,cream,'#c1ca94',2);
 u.text(done?phrase.replace('___',word):phrase,240,583,26,navy,800,'center',430);
 u.text(done?desc:'看看黄圈里的图，选词填空',240,631,23,done?brown:green,700,'center',427);
 options(id,s.review).forEach((n,k)=>{
  const fill=done?(n===id?green:n===s.answer?'#ad3b26':cream):cream;
  button(u,82+k*158,736,145,105,all[n][0],()=>pick(u,n),fill,fill===cream?navy:cream,25);
 });
 if(done){
  const msg=ok?'答对了！':'记住啦，';
  u.text(msg+word+'  ·  '+zh,240,809,23,ok?green:red,800,'center',420);
  if(ok)for(let k=0;k<6;k++){
   const t=Math.max(0,1-(u.t-s.tick)/.94);
   const a=k*Math.PI/3;
   if(t>0)u.img('fl'+k,cx+Math.cos(a)*(85-t*44),cy+Math.sin(a)*(85-t*44)-52*(1-t),51,0,u.t+a,t);
  }
 }else u.text('每答对一题，就能种下一朵花',240,811,20,'#476139',700);
 if(feed||done){
  const caption=feed?(done?'继续种花':'开始种花'):(!s.review&&(id+1)%6===0?'打开花园':'下一个单词');
  button(u,240,897,437,105,caption,()=>{
   if(done)advance(u);else u.sound('tap');
   if(feed)u.enter();
  });
 }else button(u,240,897,437,105,s.mode==='clue'?'收起中文提示':'看中文提示',()=>{
  s.mode=s.mode==='clue'?'quiz':'clue';u.sound('tap');
 },'#d3e9bd',green,24);
}
function score(u,feed){
 const complete=s.review||s.id===23;
 const progress=s.review?24:s.id+1;
 u.ink(complete?'我的单词花园':'这一页读完啦',240,59,37,green,cream,6,3);
 u.text('初次答对 '+s.right+' / '+progress+'   ·   待复习 '+s.incorrect.length,240,124,23,navy,800);
 u.rect(18,175,444,563,37,cream,'#adc68a',2.4);
 for(let id=0;id<24;id++){
  const x=68+69*(id%6),y=268+130*Math.floor(id/6);
  u.img('pot',x,y+19,88);
  if(id<progress){
   if(s.incorrect.includes(id))u.text('?',x,y-21,31,red,800);
   else{
    u.line(x,y-16,x,y+7,'#368749',4);
    u.ellipse(x+8,y-3,11,5,leaf,-.54);
    u.img('fl'+(id%7),x,y-28+2*Math.sin(2*u.t+id),68,0,.11*Math.cos(2*u.t+id));
   }
  }else u.circle(x,y-14,5,'#dbc793');
 }
 u.text(complete?s.incorrect.length?'带问号的花盆，答对后就会开花':'24 朵花开齐了！':'再读一页，继续种花',240,783,23,green,800,'center',422);
 const txt=!complete?'读下一页':s.incorrect.length?'复习 '+s.incorrect.length+' 个词':'从头再读';
 button(u,240,888,410,113,txt,()=>{
  if(!complete){s.mode='quiz';prepare(u,s.id+1);}
  else if(s.incorrect.length){s.review=true;s.index=0;s.mode='quiz';prepare(u,s.incorrect[0]);}
  else {s=nest();u.sound('tap');}
  if(feed)u.enter();
 });
}
export function paint(u,feed){
 paper(u);
 if(s.mode==='score')score(u,feed);else{
  quiz(u,feed);
  if(s.mode==='clue'){
   u.rect(13,602,454,57,19,cream);
   u.text('黄色圆圈里的是「'+all[s.id][1]+'」',240,631,24,brown,800);
   if(s.answer>=0)s.mode='quiz';
  }
 }
}
