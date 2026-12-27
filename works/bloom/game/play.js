import {gardens,create,pick,largest} from './garden.js';
const forest=edition.palette[0],light=edition.palette[1],mint=edition.palette[2],lemon=edition.palette[3];
let g=create(0),last=null,when=-5,wrong=-1,msg='',end=-1,mark=largest(g.flowers),mode='play';
const loc=i=>[73.5+(i%4)*111,324+Math.floor(i/4)*111];
function restart(u,n){
 g=create(n);last=null;wrong=-1;msg='';end=when=-9;mode='play';mark=largest(g.flowers);u.sound('tap');
}
function choose(u,i){
 if(g.won||g.lost)return;
 last=pick(g,i);when=u.t;wrong=-1;mode='play';
 if(!last){wrong=i;msg='要找上下或左右相邻的同种花';u.sound('bad');return;}
 const n=last.wave.length;
 msg=last.rescue?'小蜜蜂补种了一组相邻花':last.swarm?'蜜蜂出动，一起采到了 '+n+' 朵':n>=4?'一次采到 '+n+' 朵，蜜蜂能量 +1':'花束里多了 '+n+' 朵';
 mark=largest(g.flowers);
 if(g.won||g.lost){end=u.t;u.sound(g.won?'win':'bad');if(g.won)u.record(g.n+1);}
 else u.sound(n>2?'flowers':'good');
}
function background(u){
 u.bg();
 for(let i=0;i<28;i++){
  const x=u.left+((i*38.44+u.t*11)%(u.right-u.left)),y=u.bottom-((i*71.67+u.t*18)%(u.bottom-u.top));
  u.circle(x,y,2.04+1.27*Math.cos(3*u.t+i),'#fff985ae');
  if(i%5===0)u.ray(x,y,5,'#fffbd4');
 }
}
function pill(u,x,y,w,h,c,ink=light){
 u.rect(x-w/2,y-h/2+5,w,h,h/2,'#15311c99');
 u.rect(x-w/2,y-h/2,w,h,h/2,c,ink,2.7);
}
function action(u,txt,x,y,w,cb,green=true){
 const Y=y+(u.down(x-w/2,y-50,w,100)?6:0);
 pill(u,x,Y,w,83,green?'#236345':'#bb6422','#ffdb77');
 u.rect(x-w/2+4,Y-37,w-8,66,38,green?'#389566':'#f09a42','#fce993',1.5);
 u.rect(x-w/2+19,Y-32,w-38,15,8,'#ffffcd30');
 u.ink(txt,x,Y-5,w>296?35:26,light,green?forest:'#804522',4,3,w-22);
 u.hit(x-w/2,y-54,w,108,cb);
}
function hud(u,feed){
 if(feed)u.img('logo',240,75,400);
 else {
  pill(u,240,73,434,105,'#ffeec5',forest);
  u.img('f'+gardens[g.n][1][0],66,63,87);
  u.img('f'+gardens[g.n][1][2],416,88,78,0,.28);
  u.text('花圃 '+(g.n+1)+' / 8',240,48,20,'#39765a',800);
  u.ink(gardens[g.n][0],240,86,36,forest,'#fff9cc',4,2,273);
 }
 pill(u,240,199,441,91,'#1d4739f2','#ffecaa');
 u.text('剩余',76,176,19,mint,800);
 u.ink(g.step+' 步',76,214,29,light,'#153e2d',3,1,97);
 u.line(136,173,136,225,'#a8cd97',2);
 u.text('花束进度',238,179,21,mint,800);
 u.rect(158,201,168,24,13,'#072e27','#6a9760',1.8);
 u.rect(160,203,164*Math.min(1,g.total/g.goal),20,11,'#67c967');
 u.ink(g.total+' / '+g.goal,241,212,21,'#ffffde','#153722',3.7,1,132);
 u.img('bee',381,191+3*Math.sin(u.t*4),73,0,-.07);
 u.ink('×'+g.bee,432,209,25,lemon,forest,3.7,1,38);
}
function board(u){
 const t=u.t-when;
 u.rect(6,259,468,464,66,'#0f361cc4','#eed786',3.1);
 u.rect(13,266,454,450,61,null,'#a0d879',2);
 for(let i=0;i<16;i++){
  const [x,y]=loc(i);
  u.circle(x,y+4,52,(i+Math.floor(i/4))%2?'#518432ad':'#3e732adb','#95b85c48',2);
  u.ellipse(x,y+23,39,25,'#1c380754');
  if((!g.total||t>5||wrong>=0)&&mark.includes(i)){
   const z=49+Math.sin(3.4*u.t)*2;
   u.circle(x,y,z,'#d8f23b23','#f7ec82',3.8);
   u.ray(x-29,y-38,8,'#fff9c4',.29);
  }
  const k=Math.max(0,1-t/.275);
  const drop=last&&t<.275?Math.min(last.dist[i]*.88,.97)*Math.pow(k,2):0;
  const zoom=u.down(x-55,y-55,111,111)?98:116;
  const yy=y-drop*(i<4?18:67)+1.6*Math.sin(2.3*u.t+i);
  const angle=.16*Math.sin(i*14)+.056*Math.cos(u.t*1.4+5*i);
  u.img('f'+g.flowers[i],x+(i===wrong&&t<.38?Math.cos(t*55)*6:0),yy,zoom*(1-drop*.58),0,angle,1-drop*.26);
  u.hit(x-55,y-55,110,110,()=>choose(u,i));
 }
 if(last&&t<.63){
  const p=t/.63;
  for(let j=0;j<last.wave.length;j++){
   const i=last.wave[j],[x,y]=loc(i);
   const xx=x+(240-x)*p,yy=y+(203-y)*p*p-81*Math.sin(p*Math.PI);
   u.img('f'+last.backup[i],xx,yy,90-54*p,0,p*3.54,1-p*.61);
   u.ray(xx,yy+30,10,'#fff4ae',p*1.57);
  }
  const [x,y]=loc(last.wave[0]);u.ink('+'+last.wave.length,x,y-18-46*p,39,lemon,forest,5,2,94);
 }
 if(g.swarm)u.img('bee',238+Math.cos(3*u.t)*171,493+Math.sin(u.t*5.24)*208,90,0,.317*Math.cos(5*u.t));
}
function bottom(u,feed){
 const txt=g.swarm?'点一种花，采走全部同色花':u.t-when<1.43?msg:g.bee&& !feed?'点蜜蜂帮忙，可采下所有同色花':'点相邻的同色花，一次至少两朵';
 pill(u,240,776,446,63,'#1a452fcf','#eef6a0');
 u.text(txt,240,774,23,light,800,'center',406);
 if(feed)action(u,g.total?'继续采花':u.best>0&&u.best<8?'继续花旅':'走进花田',240,886,341,()=>{
   if(!g.total&&u.best>0&&g.n===0&&u.best<8)restart(u,u.best);
   u.sound('tap');u.enter();
 });
 else{
  action(u,g.swarm?'取消帮忙':'蜜蜂帮忙 × '+g.bee,135,889,251,()=>{
   if(!g.bee){msg='一次采下四朵，就能请来蜜蜂';when=u.t;last=null;u.sound('tap');return;}
   g.swarm=!g.swarm;u.sound('tap');
  });
  action(u,'重种本关',374,889,190,()=>restart(u,g.n),false);
 }
}
function result(u,feed){
 const win=g.won;
 u.rect(25,131,430,645,78,'#214837cc',forest,3);
 u.rect(25,121,430,643,78,'#ffefc8','#fffcec',5);
 u.rect(37,133,406,619,69,null,'#d1a46d',2);
 u.ink(win?(g.n===7?'花园大丰收':'花束已送达'):'再试一次吧',240,205,39,forest,'#fffce8',4,2,399);
 u.text(gardens[g.n][0]+'   ·   第 '+(g.n+1)+' 关',240,256,22,'#57824b',700);
 for(let j=0;j<9;j++){
  const x=240+Math.cos(j*2.4)*Math.sqrt(j)*43,y=435+Math.sin(j*2.4)*Math.sqrt(j)*35;
  u.img('f'+gardens[g.n][1][j%gardens[g.n][1].length],x,y,132,0,Math.sin(u.t*1.5+j)*.08);
 }
 u.img('bee',342+Math.cos(u.t)*32,318+Math.sin(u.t*2)*15,103,0,.36);
 u.ink('收集 '+g.total+' / '+g.goal+' 朵',240,634,34,'#236245','#fffde1',3,1,345);
 u.text('最大一片 '+g.largest+' 朵   ·   剩余 '+g.step+' 步',240,694,23,'#79482f',800,'center',357);
 action(u,win?g.n<7?'去下一座花圃':'重游花田':'重新种一回',240,892,359,()=>{
  restart(u,win?(g.n+1)%8:g.n);if(feed)u.enter();
 });
}
export function paint(u,feed){
 background(u);
 if((g.won||g.lost)&&u.t-end>.61){result(u,feed);return;}
 hud(u,feed);board(u);bottom(u,feed);
}
