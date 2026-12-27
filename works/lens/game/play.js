import {pairs,focus,report,photo,recommend} from './film.js';
const film=edition.palette[0],black=edition.palette[1],white=edition.palette[2],gray=edition.palette[3],accent=edition.palette[4],gutter='#313335';
const a=[];let cover=0,card=false,at=-4;
const two=k=>('0'+k).slice(-2);
function shot(u,n,x,y,w,h,zoom=0){
 u.photo('ABCDE'[Math.floor(n/4)],x,y,w,h,.5,focus[n],n%4,2,2,1.028+zoom);
}
function btn(u,x,y,w,t,f,on=false){
 const off=u.down(x,y,w,104)?4:0;
 u.rect(x,y+11+off,w,82,15,on?accent:gutter,on?accent:'#5a5e5b',1.6);
 u.text(t,x+w/2,y+50+off,25,on?black:white,800,'center',w-22);
 u.hit(x,y,w,104,f);
}
function frame(u,x,y,w,h){
 const c='#f8f1dfcf';
 for(let s=0;s<4;s++){
  const X=x+(s%2?w:0),Y=y+(s>=2?h:0);
  u.line(X,Y,X+(s%2?-1:1)*19,Y,c,2.1);
  u.line(X,Y,X,Y+(s>=2?-1:1)*19,c,2.1);
 }
}
function strip(u,start,end){
 for(let x of [-24,480]){
  u.rect(x,start,24,end-start,0,black);
  for(let j=0;j<Math.floor((end-start)/38);j++)u.rect(x+6,start+10+38*j,12,21,3,'#545552');
 }
}
function take(u,k){
 a.push(k);at=u.t;
 if(canExport()){cover=recommend(a);card=false;u.sound('filmstock');}
 else u.sound('camera');
}
function stepBack(u){
 if(!a.length)return;
 a.pop();card=false;cover=Math.min(cover,a.length-1);u.sound('tap');at=-3;
}
function header(u,j){
 u.circle(21,35,8,accent);u.ink('你的城市底片',43,31,31,white,null,0,0,298,900,'left');
 u.text(two(j+1)+' / 10',467,31,25,accent,800,'right');
 u.line(12,70,468,70,'#464746',1.2);
 u.text(pairs[j][0],11,103,23,white,800,'left');
 u.text(pairs[j][1],105,102,23,gray,600,'left',198);
 u.text('留下哪一张？',468,103,21,white,700,'right');
}
function pick(u,feed){
 u.fill(film);strip(u,u.top,u.bottom);header(u,a.length);
 for(let j=0;j<2;j++){
  const x=7,y=149+j*341,w=466,h=310,n=photo(a.length,j);
  shot(u,n,x,y,w,h,u.down(x,y,w,h)?.064:0);
  frame(u,x+14,y+14,w-28,h-28);
  u.rect(36,y+241,52,43,5,'#10100feb');
  u.text(j?'B':'A',62,y+262,23,white,800);
  const txt=pairs[a.length][5+j];
  u.ink(txt,101,y+260,23,white,'#0f17179e',4.1,2,301,800,'left');
  u.circle(423,y+259,21,'#161817c4',white,2);
  u.circle(423,y+259,13,white);
  u.hit(x,y,w,h,()=>take(u,j));
 }
 for(let j=0;j<10;j++)u.rect(10+j*46.4,822,41,4.6,2,j<=a.length?accent:'#545456');
 if(feed)btn(u,8,846,464,a.length?'继续选片，冲印相册':'开始城市漫游',()=>{u.sound('filmstock');u.enter();},true);
 else if(a.length){
  btn(u,8,846,165,'上一组',()=>stepBack(u));u.text('轻触照片留下这一帧',331,895,22,gray,600,'center',263);
 }else u.text('轻触照片留下这一帧',240,897,23,gray,700);
 const t=u.t-at;
 if(t>0&&t<.197)u.fill('rgba(245,232,205,'+(.398-2*t)+')');
}
function legend(u,x,y,label,sum,t,c,fg){
 u.text(label+' '+sum,x,y,19,fg,700,'left');
 for(let j=0;j<5;j++)u.rect(x+44+27*j,y-5,23,13,2,j<sum?c:'#53595b');
 u.text((5-sum)+' '+t,x+181,y,19,fg,700,'left');
}
function ribbon(u,r,y,active){
 for(let j=0;j<10;j++){
  const x=11+j%5*92,Y=y+Math.floor(j/5)*98;
  shot(u,r.picks[j],x+3,Y+3,84,84);
  if(active){
   if(j===cover)u.rect(x+1,Y+1,88,88,1,null,r.accent,4.5);
   u.hit(x,Y,90,91,()=>{cover=j;u.sound('camera');});
  }
 }
}
function reportView(u,feed){
 u.fill(film);const r=report(a),col=r.accent;
 shot(u,r.picks[cover],u.left,u.top,u.right-u.left,286-u.top);
 u.rect(9,5,179,44,6,'#111416cd');u.text('我的城市底片',98,26,21,white,700);
 u.rect(330,210,139,49,6,'#111416cd');u.text('封面   '+two(cover+1),399,232,21,white,800);
 u.ink(r.value[0],14,336,42,col,null,0,0,249,900,'left');
 u.text('FILM  /  '+two(r.main+1),466,340,20,gray,600,'right');
 u.wrap(r.value[2],14,400,23,white,450,34,600,'left');
 legend(u,13,507,'暖',r.warm,'冷',col,white);legend(u,251,507,'人',r.crowd,'物',col,white);
 u.line(14,547,466,547,'#545455',1.2);
 u.text('选出你的封面',14,589,25,white,800,'left');u.text(pairs[cover][0]+'   '+pairs[cover][1],466,590,20,col,600,'right');
 ribbon(u,r,629,true);
 if(feed)btn(u,6,843,468,'把这卷底片冲印成海报',()=>{card=true;u.sound('filmstock');u.enter();},true);
 else{
  btn(u,7,844,123,'改选',()=>stepBack(u));
  btn(u,139,844,122,'重测',()=>{a.length=0;cover=0;at=-3;u.sound('tap');});
  btn(u,272,844,201,'冲印海报',()=>{card=true;u.sound('filmstock');},true);
 }
}
export function canExport(){return a.length===10;}
export function drawCard(u){
 const r=report(a),col=r.accent;
 u.fill(white);u.rect(9,12,462,917,2,film);
 u.text('CITY FILM     /     '+two(r.main+1),25,50,21,col,700,'left');
 u.text(pairs[cover][0]+'   '+pairs[cover][1],454,49,19,white,600,'right',236);
 shot(u,r.picks[cover],24,86,432,379);frame(u,34,96,412,359);
 u.ink(r.value[0],24,523,44,white,null,0,0,270,900,'left');
 u.text('FRAME    '+two(cover+1),453,530,18,col,600,'right');
 u.text(r.value[1],23,589,23,white,700,'left',433);
 u.line(22,633,458,633,col,1.5);
 for(let j=0;j<10;j++)shot(u,r.picks[j],23+(j%5)*88,660+Math.floor(j/5)*89,82,82);
 u.text(r.value[3],240,882,22,col,600,'center',429);
}
export function paint(u,feed){
 if(!canExport())pick(u,feed);
 else if(!card||feed)reportView(u,feed);
 else{
  drawCard(u);
  u.text('轻触底片返回选片台',240,950,16,black,600);
  u.hit(2,0,476,957,()=>{card=false;u.sound('tap');});
 }
}
