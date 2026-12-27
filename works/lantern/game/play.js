import {chapter,ends,clues,info,advance,signal} from './tale.js';
const night=edition.palette[0],sea=edition.palette[1],ruby=edition.palette[2],gold=edition.palette[3],glow=edition.palette[4],cream='#fff2d6',mint='#bcd8cd',sienna='#59231f';
let notes='',path=['start'],seen=0,panel=false,preview=false,at=-10;
const here=()=>path[path.length-1],end=()=>here()[0]==='E',num=()=>Number(here().slice(1));
const count=u=>ends.filter((_,j)=>((u.best|seen)&(1<<j))>0).length;
function bloom(u,x,y,r,a){
 const c=u.ctx;c.save();c.translate(x,y);c.rotate(a);
 for(let i=0;i<5;i++){
  c.rotate(Math.PI*2/5);u.ellipse(0,r*.61,.45*r,r*.585,'#b63a31');u.ellipse(0,r*.452,.31*r,r*.41,'#dc7050');
 }
 u.circle(0,0,r*.31,gold);c.restore();
}
function picture(u,n,x,y,w,h,anim=0){
 const focusX=[.48,.57,.625,.569,.473,.50,.5,.526,.608,.507,.492,.544];
 const focusY=[.495,.537,.45,.64,.491,.389,.6,.495,.677,.739,.594,.483];
 u.photo('ABC'[Math.floor(n/4)],x,y,w,h,focusX[n],focusY[n],n%4,2,2,1.029+anim);
}
function scene(u,n,stop=462){
 u.fill(night);const W=u.right-u.left;
 picture(u,n,u.left,u.top,W,stop-u.top,.009+.009*Math.sin(u.t*.472));
 const age=u.t-at;
 const H=stop-u.top;
 for(let j=0;j<36;j++){
  const x=u.left+((j*97.45+u.t*6)%W)+15*Math.sin(2.3*j+u.t*.64);
  const t=(u.t*(11+j%4*5)+141.32*j)%H;
  if(j%6===2){
   const y=u.top+t;u.ellipse(x,y,5,2.75,'#da533ab8',u.t+j*1.67);
  }else{
   const y=stop-t,r=1.6+1.04*Math.sin(j+.94*u.t);
   u.circle(x,y,r*2.42,'#ffcd6a31');u.circle(x,y,r,'#ffe091c5');
  }
 }
 for(let j=0;j<35;j++){
  const a=1-Math.cos((j+1)*Math.PI/70);
  u.rect(u.left,stop-(35-j)*5,W,5.6,0,'rgba(15,36,44,'+a+')');
 }
 if(age>=0&&age<.31)u.rect(u.left,u.top,W,H,0,'rgba(20,30,33,'+(.58-.58*age/.31)+')');
}
function caption(u,label,num){
 u.rect(6,12,150,45,22,'#101d20cd','#eac2827f',1.1);u.text(label,81,33,19,glow,700,'center',138);
 u.rect(336,12,136,45,22,'#101d20cd','#eac2827f',1.1);u.text(num,404,33,18,cream,700,'center',114);
}
function rule(u,x,y,w){
 u.line(x,y,x+w,y,'#e2b56f75',1.28);
 for(let i=0;i<2;i++)u.ray(x+i*w,y,6,gold,0,4,.54);
}
function action(u,j,label,hot,cb){
 const x=12,y=641+110*j,w=456,h=103;
 const v=u.down(x,y,w,h)?4:0,Y=y+v,fg=hot?glow:mint;
 const frame=(q,fill,c,s)=>{
  const a=x+q,b=Y+7+q,z=x+w-q,t=Y+h-7-q,k=14;
  u.poly([[a+k,b],[z-k,b],[z,b+k],[z,t-k],[z-k,t],[a+k,t],[a,t-k],[a,b+k]],fill,c,s);
 };
 frame(0,hot?ruby:sea,hot?gold:'#8ca398',2);frame(6,null,hot?'#eaba74ad':'#87a9976f',1.2);
 for(let k=0;k<2;k++)u.ray(51+378*k,Y+51,8,fg,0,4,.45);
 u.text(label,240,Y+50,26,hot?cream:mint,800,'center',346);
 u.hit(x,y,w,h,cb);
}
function nav(u,x,label,fn){
 u.text(label,x,905,21,u.down(x-109,860,218,90)?gold:mint,700,'center',200);
 u.hit(x-109,860,218,90,fn);
}
function decide(u,k){
 path=advance(path,k);at=u.t;notes='';
 if(end()){seen|=1<<num();u.record(seen);u.sound('gong');}
 else u.sound(['book','recall','elder','seam'].includes(here())?'gong':'whizz');
}
function reset(u){
 path=['start'];panel=preview=false;at=u.t;u.sound('whizz');
}
function header(u,txt){
 u.ink(txt,240,386,39,glow,night,3.7,1,427);
 rule(u,107,428,266);
}
function read(u,feed){
 const view=feed&&preview,unfurl=here()==='start'&&!view;
 const n=view?chapter.seam:info(path);
 scene(u,n[0]);caption(u,n[1],feed?'四种结局':'灯影渡  /  '+path.length);
 if(unfurl)u.img('title',240,343,323);
 else header(u,n[2]);
 const y=459;
 u.wrap(n[3],240,y,25,cream,435,37,600);
 u.text(n[4],240,593,23,glow,700,'center',443);
 if(feed){
  action(u,0,preview?'合上这盏鱼灯':'先看一眼灯里的线索',false,()=>{preview=!preview;at=u.t;u.sound(preview?'gong':'whizz');});
  action(u,1,here()==='start'?(preview?'从这枚铃追查下去':'提灯入夜'):'回到刚才的故事',true,()=>{
   if(here()==='start'&&preview)path=['start','seam'];
   preview=false;panel=false;at=u.t;u.sound('whizz');u.enter();
  });
  bloom(u,138,904,9,.36);bloom(u,342,904,9,.36);
  u.text('元 宵 奇 谭',240,903,20,gold,600);
 }else{
  action(u,0,n[5][0],true,()=>decide(u,0));
  action(u,1,n[6][0],false,()=>decide(u,1));
  if(path.length>1)nav(u,121,'回到上一幕',()=>{
   if(path.length>1){path=path.slice(0,-1);at=u.t;u.sound('whizz');}
  });else u.text('第一幕',121,905,20,gold,700);
  bloom(u,240,905,9.5,.48);nav(u,359,'结局册   '+count(u)+' / 4',()=>{panel=true;u.sound('tap');});
 }
}
function ending(u,feed,pure=false){
 const n=ends[num()],y=pure?594:464,step=pure?26:23;
 scene(u,n[0],y-1);
 caption(u,'灯影渡   /   终篇','结局  0'+(num()+1));
 if(pure)u.img('title',240,y-171,317);
 u.ink(n[1],240,y-66,39,glow,night,3.7,1,433);rule(u,103,y-22,274);
 u.wrap(n[2],240,y+15,step,cream,432,step+11,600);
 u.text(n[3],240,y+(pure?135:97),step,cream,600,'center',440);
 u.text(n[4],240,y+(pure?178:136),step+2,glow,800,'center',448);
 if(pure){
  bloom(u,240,845,16,.37);u.text(n[5],240,903,21,mint,600);return;
 }
 action(u,0,path.length>1?'回到上一个选择':'再走一回',false,()=>{
  if(path.length<=1)reset(u);else{path=path.slice(0,-1);at=u.t;u.sound('whizz');}
 });
 action(u,1,feed?'回到结局册':'翻开结局册   '+count(u)+' / 4',true,()=>{panel=true;u.sound('gong');if(feed)u.enter();});
 u.text(n[5],240,905,18,mint,600,'center',419);
}
function ring(u,feed){
 scene(u,6);caption(u,'三更 · 雾桥','灯影渡   /   铃语');header(u,'敲出回家的暗号');
 const known=clues(path).tune;
 u.text(known?'想起了，两短一长。':'一共三声，你想怎么敲？',240,467,25,cream,700);
 for(let i=0;i<3;i++){
  const x=123+i*117,y=563;
  u.circle(x,y,41,i===notes.length?gold:sea,gold,2.2);
  u.text(i<notes.length?notes[i]==='0'?'短':'长':i+1,x,y-1,24,i===notes.length?sienna:glow,800);
 }
 if(feed){
  action(u,0,'重听铃声',false,()=>u.sound('gong'));
  action(u,1,'继续摇铃',true,()=>{panel=false;u.enter();});
  return;
 }
 for(let k=0;k<2;k++)action(u,k,k?'长铃  —':'短铃  ·',k===0,()=>{
  notes+=String(k);u.sound(k?'gong':'bell');
  if(notes.length===3){
   path=signal(path,notes);notes='';at=u.t;
   if(end()){seen|=1<<num();u.record(seen);u.sound('win');}
  }
 });
 nav(u,121,notes.length?'撤回一声':'回到上一幕',()=>{
  if(notes.length)notes=notes.slice(0,-1);else path=path.slice(0,-1);u.sound('tap');
 });
 nav(u,359,'结局册   '+count(u)+' / 4',()=>{panel=true;u.sound('tap');});
}
function collection(u){
 scene(u,3,249);u.img('title',240,84,237);
 u.ink('结 局 册     '+count(u)+' / 4',240,194,24,cream,night,3,1);
 const hints=['替没上岸的人捎一句话','让鱼灯顺水而行','试试松开红线','问过两岸的人，记住铃声'];
 ends.forEach(([frame,t],i)=>{
  const y=239+i*133,on=!!((u.best|seen)&(1<<i));
  u.rect(10,y,460,119,15,on?'#214044':'#192f34',on?'#ad8651':'#365252',1.5);
  if(on)picture(u,frame,19,y+9,138,101);
  else{u.rect(19,y+9,138,101,8,'#10242a');bloom(u,88,y+60,16,.46);}
  u.text(on?t:'未收集   0'+(i+1),178,y+35,25,on?glow:mint,800,'left',270);
  u.text(on?'轻点重温结局':hints[i],178,y+82,19,on?cream:'#9eb6ad',600,'left',271);
  if(on)u.hit(11,y,458,119,()=>{path=['E'+i];at=u.t;panel=false;u.sound('gong');});
 });
 btn(u,9,'返回故事',()=>{panel=false;u.sound('tap');},false);
 btn(u,248,'重新开始',()=>reset(u),true);
}
function btn(u,x,t,f,hot){
 u.rect(x,821,222,94,19,hot?ruby:sea,gold,1.6);
 u.text(t,x+111,867,26,glow,800);u.hit(x,818,222,101,f);
}
export function canExport(){return end()&&!panel;}
export function drawCard(u){ending(u,false,true);}
export function paint(u,feed){
 if(panel&&!feed)collection(u);
 else if(here()==='ring')ring(u,feed);
 else if(end())ending(u,feed);
 else read(u,feed);
}
