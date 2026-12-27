import {labs,test,optics,goal} from './lab.js';
const ink=edition.palette[0],deep=edition.palette[1],aqua=edition.palette[2],blue=edition.palette[3],gold=edition.palette[4],brass='#d39d55',paper='#fff1d0',gray='#c1d9e4';
const init=()=>({i:0,tilt:labs[0][1],turns:0,mode:'align',answer:-1,hint:false,mark:-5,correct:0,visited:0,fail:0});
let s=init();
const rad=Math.PI/180,X=240,Y=343;
const pos=(a,r)=>[X+r*Math.cos(a*rad),Y-r*Math.sin(a*rad)];
function sky(u){
 u.bg();
 for(let i=0;i<26;i++){
  const x=u.left+((i*126.31+47)%(u.right-u.left)),y=u.top+((i*97.925+105)%(u.bottom-u.top));
  const b=2.6+2.1*Math.sin(u.t*2.335+i);
  if(i%3)u.circle(x,y,b*.48,'#fff3c68a');
  else u.ray(x,y,b,'#ffffe0e3');
 }
}
function panel(u,x,y,w,h,fill=ink,col=brass,r=20){
 u.rect(x-w/2,y-h/2+5,w,h,r,'#01051690');
 u.rect(x-w/2,y-h/2,w,h,r,fill,col,2.3);
 u.rect(x-w/2+5,y-h/2+5,w-10,h-10,Math.max(5,r-4),null,col+'58',1.1);
}
function header(u,feed){
 u.ink('光线实验室',240,35,41,paper,ink,5.65,2,282);
 for(let j of [-1,1]){
  u.ray(240+j*147,35,11,gold,.05,4,.371);
  u.line(240+j*163,35,240+j*217,35,brass,1.67);
 }
 const desc=feed?'平面镜  /  光的反射':s.mode==='end'?'实验完成':'实验 0'+(s.i+1)+' / 06';
 u.ink(desc,240,82,20,gold,ink,3.6,1,371);
}
function ray(u,a,r0,r1,hot,warm,core,flip=false){
 const [x,y]=pos(a,r0),[m,n]=pos(a,r1);
 for(const [l,c] of [[18,hot+'21'],[9,hot+'47'],[4.4,warm],[1.7,core]])u.line(x,y,m,n,c,l);
 const d=flip?1:-1;
 const q=.5+(flip?-.19:.19)*Math.cos(u.t*3);
 const [xx,yy]=pos(a,r0+(r1-r0)*q);
 for(const j of [-1,1])u.line(xx,yy,xx+d*12*Math.cos(a*rad+j*.5),yy-d*12*Math.sin(a*rad+j*.5),core,3);
}
function arc(u,a,b,r,c){
 const g=u.ctx;g.beginPath();g.arc(X,Y,r,-Math.max(a,b)*rad,-Math.min(a,b)*rad);
 g.strokeStyle=c;g.lineWidth=2.4;g.stroke();
}
function instrument(u,data,hit){
 const {source,normal,out,incidence}=data;
 u.img('astrolabe',X,Y,490);
 for(let i=0;i<50;i++){
  const [x,y]=pos(i*137.53,38+(i*127.1)%147);
  u.circle(x,y,.9+Math.sin(u.t+i)*.466,'#ffeaa075');
 }
 const target=goal(s.i),[tx,ty]=pos(target,176);
 u.fog(tx,ty,hit?58:43,hit?'#57ffeae0':'#2689ca9e');
 u.img('target',tx,ty,hit?58:46,0,.18*Math.sin(u.t));
 if(hit)for(let k=0;k<6;k++){
  let a=k*Math.PI/3+u.t,r=32+5*Math.sin(3.1*u.t+k);
  u.ray(tx+Math.cos(a)*r,ty+Math.sin(a)*r,7,gold,a);
 }
 const [xx,yy]=pos(source,188);
 u.img('emitter',xx,yy,79,0,(180-source)*rad);
 // A sequence of short strokes works without an optional setLineDash implementation.
 for(let i=-121;i<=166;i+=14){
  const p=pos(normal,i),q=pos(normal,i+7);
  u.line(...p,...q,'#bcd9efd9',2.5);
 }
 const [nx,ny]=pos(normal,-125);
 u.ink('法线',nx,ny+14,19,gray,ink,3,1,60);
 if(s.hint&&!hit){
  const a=labs[s.i][2];
  for(let r=-88;r<=80;r+=15)u.line(...pos(a,r),...pos(a,r+8),'#fff5b597',2.85);
 }
 ray(u,source,8,156,'#ff9322','#ffb542','#fff8ac',true);
 ray(u,out,7,183,'#2ac9ff','#47ddea','#d5ffff');
 arc(u,source,normal,57,gold);arc(u,out,normal,74,aqua);
 u.img('mirror',X,Y,219,0,-s.tilt*rad);
 if(hit)u.ray(X,Y,14,'#ffffd2',.31);
 const rayTag=hit?'已点亮':'星标';
 if(!hit||Math.abs(out-normal)>33){
  const [a,b]=pos(target,136);
  if(Math.abs(out-target)>=22||hit)u.ink(rayTag,a,b,17,hit?gold:paper,ink,3.5,1,70);
 }
}
function turn(u,d){
 const next=Math.min(25,Math.max(-25,s.tilt+d));
 if(next===s.tilt){u.sound('bad');return;}
 s.turns++;s.tilt=next;s.mark=u.t;
 if(s.tilt===labs[s.i][2]){u.record(s.i+1);u.sound('chime');}else u.sound('tap');
}
function nav(u,title,cb,x=240,y=888,w=427,active=true){
 const Y=y+(u.down(x-w/2,y-53,w,106)?4:0);
 panel(u,x,Y,w-3,85,active?'#146366':deep,active?'#ecd491':brass,26);
 u.ink(title,x,Y-3,w>288?29:26,active?'#fff5cd':paper,active?'#153d43':ink,2.7,1,w-29);
 u.hit(x-w/2,y-54,w,108,cb);
}
function forward(u){
 s.i++;s.hint=false;s.answer=-1;s.fail=0;
 if(s.i>=labs.length){s.mode='end';u.sound('win');return;}
 s.mode='align';s.tilt=labs[s.i][1];u.sound('tap');
}
function play(u,feed){
 const rec=labs[s.i],data=optics(rec[0],s.tilt),hit=data.out===goal(s.i);
 instrument(u,data,hit);
 panel(u,240,627,464,82,'#081c34ed','#ae8a54',22);
 u.text('入射角  '+data.incidence+'°',127,625,25,gold,900,'center',210);
 u.line(240,603,240,649,brass,1.5);
 u.text('反射角  '+data.reflection+'°',353,625,25,aqua,900,'center',210);
 const tip=hit?'命中！入射角等于反射角':s.hint?'顺着淡金虚线，把镜面调到 '+rec[2]+'°':rec[3];
 u.ink(tip,240,698,22,hit?gold:paper,ink,4,1,450);
 for(const d of [-1,1]){
  const x=240+164*d;
  nav(u,d===-1?'− 5°':'+ 5°',()=>turn(u,5*d),x,779,144,false);
 }
 u.ink('镜面倾角',240,758,20,gray,ink,3,1,145);
 u.ink(s.tilt+'°',240,796,33,paper,ink,4,1,128);
 if(feed)nav(u,hit?(s.i%2?'完成实验，答一题':'进入下一次实验'):'进入实验台',()=>{
  if(hit&&s.i%2===0)forward(u);else if(hit){s.mode='quiz';s.answer=-1;u.sound('good');}else u.sound('tap');
  u.enter();
 });
 else nav(u,hit?(s.i%2?'完成实验，答一题':'点亮下一颗星'):s.hint?'收起辅助线':'显示目标镜面',()=>{
  if(!hit){s.hint=!s.hint;u.sound('tap');}
  else if(s.i%2){s.mode='quiz';s.answer=-1;u.sound('good');}
  else forward(u);
 });
}
function quiz(u,feed){
 const row=test[Math.floor(s.i/2)],choices=row[row.length-3],answer=row[row.length-2],selected=s.answer>=0,correct=s.answer===answer;
 u.img('astrolabe',240,307,414);
 u.img('target',240,235,103,0,u.t*.18);
 u.text('随堂一问',240,326,30,gold,900);
 u.text(row[0],240,374,23,paper,700,'center',320);
 if(row.length===5)u.text(row[1],240,413,23,paper,700,'center',269);
 choices.forEach((a,j)=>{
  const x=83+j*157;
  const fg=j===s.answer?correct?'#27675c':'#743237':deep;
  panel(u,x,571,143,95,fg,j===s.answer?gold:brass);
  u.text(a,x,568,29,paper,900);
  u.hit(x-73,521,146,100,()=>{
   if(correct)return;
   s.answer=j;
   if(j===answer){if(!s.fail)s.correct++;u.sound('good');}else {s.fail++;u.sound('bad');}
  });
 });
 panel(u,240,729,460,130,'#0b213beb');
 u.text(correct?'答对啦':selected?'再想一想':'点选你认为正确的答案',240,705,25,correct?aqua:gold,800);
 u.text(correct?row[row.length-1]:selected?'想想角度应该从哪条线开始量。':'入射角与反射角都从法线量起。',240,748,22,paper,600,'center',415);
 if(feed)nav(u,'继续实验',()=>u.enter());
 else if(correct)nav(u,s.i===5?'查看实验记录':'下一次实验',()=>forward(u));
 else nav(u,'返回观察',()=>{s.mode='align';s.answer=-1;u.sound('tap');},240,888,410,false);
}
function summary(u,feed){
 u.img('astrolabe',240,326,445);
 for(let i=0;i<6;i++){
  const t=i*Math.PI/3;
  u.img('target',240+139*Math.cos(t),326+139*Math.sin(t),52,0,u.t*.17);
 }
 u.ink('6 / 6',240,319,52,gold,ink,5,2);
 u.text('星标全部点亮',240,378,22,paper,900);
 panel(u,240,674,458,242,'#071629ef');
 u.text('首答正确 '+s.correct+' / 3    ·    调镜 '+s.turns+' 次',240,608,23,gold,900);
 u.text('反射角等于入射角。',240,678,26,paper,800);
 u.text('光源固定时，镜面转动 5°，',240,728,22,gray,600);
 u.text('反射光的方向跟着转动 10°。',240,762,22,gray,600);
 nav(u,'再进实验室',()=>{s=init();u.sound('tap');if(feed)u.enter();});
}
export function paint(u,feed){
 sky(u);header(u,feed);
 if(s.mode==='align')play(u,feed);else if(s.mode==='quiz')quiz(u,feed);else summary(u,feed);
}
