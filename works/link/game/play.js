import {initTurn,turnOrigin,printTurn,turn} from './turn.js';
import {W,H,first,levels,effects,fresh,move,route,deal,grid,settle} from './rules.js';
import {names,profiles,garden,friend,portrait} from './album.js';
export {names} from './album.js';
let earned=false;
let show=0,petAt=-9,fromBonus=false;
const s={page:'board',level:0,board:fresh(0),select:-1,pairs:0,hints:0,shuffles:0,mistakes:0,feedback:'',until:0,seek:null,flash:null,wrong:-1,pulse:0,began:0,prev:null,shifting:-1,last:-1,stars:0,seen:0};
const Z=106,cy=516;
function xy(x,y){
 return [x===-1?11:x===W?469:240+(x-1.5)*Z,y===-1?229:y===H?790:cy+(y-2)*Z];
}
function reset(u,n){
 Object.assign(s,{page:'board',level:n,board:fresh(n),select:-1,pairs:0,hints:0,shuffles:0,mistakes:0,feedback:'',until:0,seek:null,flash:null,wrong:-1,pulse:0,began:u.t,prev:null,shifting:-1,last:-1,stars:0});
}
function say(u,txt,time=1.6){s.feedback=txt;s.until=u.t+time;}
function countStars(){return Math.max(1,3-(s.hints+s.shuffles>0?1:0)-(s.mistakes>2?1:0));}
function choose(u,i){
 if(s.board[i]<0||s.page!=='board')return;
 if(s.select===i){u.sound('tap');s.select=-1;s.seek=null;s.until=0;return;}
 const a=s.select;
 if(a<0 || s.board[a]!==s.board[i]){
  s.select=i;s.pulse=u.t;
  if(!s.seek||![s.seek.a,s.seek.b].includes(i))s.seek=null;
  u.sound('tap');s.until=0;return;
 }
 const path=route(s.board,a,i);
 if(!path){
  s.wrong=i;s.mistakes++;u.sound('bad');s.seek=null;
  say(u,'过不去啦！最多转两个弯');return;
 }
 const kind=s.board[i];s.board[i]=s.board[a]=-1;
 s.flash={t:u.t,a,b:i,path,kind};s.pairs++;s.wrong=-1;s.select=-1;s.seek=null;s.until=0;s.last=kind;
 if(s.pairs===10){
  petAt=-9;show=s.level;
  u.sound('win');s.page='won';s.stars=countStars();s.seen=Math.max(s.seen,s.level+1);u.record(s.seen);return;
 }
 u.sound('good');
 const change=settle(s.board,levels[s.level][1],s.pairs-1);
 s.board=change.board;s.prev=change.prev;s.shifting=u.t;
 if(!move(s.board)){s.board=deal(s.board);s.prev=null;say(u,'暂时无路，已帮你免费重排');}
}
function hint(u){
 s.select=-1;s.seek=move(s.board);s.hints++;u.sound('tap');say(u,'沿着发光的小路，点这两只猫');s.pulse=u.t;
}
function shuffle(u){
 s.select=-1;s.seek=null;s.flash=null;s.shuffles++;s.board=deal(s.board);s.prev=null;s.shifting=u.t;u.sound('tap');say(u,'换个位置，接着找');s.pulse=u.t;
}
function backdrop(u){
 garden(u,s.page==='profile'?show:s.level);
 // 逆光里漂浮的花瓣
 for(let j=0;j<23;j++){
  const r=(j*73.81+u.t*(13+j%6*2))%(u.bottom-u.top+80);
  const x=u.left+((j*137.56+33)%(u.right-u.left))+18*Math.sin(j*18+u.t*.58);
  const y=r+u.top-40;
  if(j%3===0)u.ray(x,y,3.9+Math.sin(j+u.t*2.11)*2,'#fff8bb',.1);
  else {u.ellipse(x,y,6+j%6,2.1+j%4,['#ee7b7dca','#8d87caca','#ed8c28de','#fff1b2b0'][Math.floor(s.level/3)],u.t*.76+j);u.ellipse(x,y-1,6+j%6,1.6+j%4,'#ffced9e5',u.t*.76+j);}
 }
}
function hud(u){
 const labels=['第 '+(s.level+1)+' 关',s.pairs+' / 10',String(s.pairs*10+s.level*100)];
 for(let i=0;i<3;i++){
  const x=[77,240,403][i],y=32;
  u.img('lacquer',x,y,158,59);
  if(i)u.img(i===1?'paw':'token',x-50,y-2,i===1?45:52);
  u.ink(labels[i],x+(i?15:0),y-4,27,edition.palette[0],edition.palette[1],3.2,2,i?86:131);
 }
}
function cta(u,txt,cb,y=899){
 const down=u.down(53,y-52,374,104),Y=y+(down?5:0);
 u.img('jade',240,Y,down?350:364);
 const fill='#fff4c7';
 u.ink(txt,208,Y-9,45,fill,'#195136',6,4,211,900,'center','#113722');
 u.hit(53,y-54,374,108,cb);
 u.ray(111,Y-31,6+Math.sin(u.t*3)*3,'#fff');
}
function strip(u,txt,y=818){
 u.rect(28,y-22,424,46,23,'#793321','#ffc974',2);
 u.rect(33,y-19,414,37,18,edition.palette[3]);
 u.text(txt,240,y-2,22,edition.palette[2],800,'center',390);
}
function head(u,feed){
 if(feed){
  const y=159+Math.sin(u.t*1.6)*2.3;
  u.img('logo',240,y-6,395);
  for(let i=0;i<3;i++)u.ray([54,400,126][i],y+[-30,-15,-49][i],8+Math.sin(i*5+u.t*2.9)*4,'#fff6b6',.08);
 }else{
  u.img('lacquer',240,140,434,140);
  u.img('sprig',80,123,76);u.img('sprig',400,123,76);
  u.ink(levels[s.level][0],240,116,39,'#fff5ca','#762607',6,3,249);
  let text=s.until>u.t?s.feedback:s.select>=0?'再找一只「'+names[s.board[s.select]]+'」':s.pairs===0?'连相同的猫，最多转两个弯':effects[levels[s.level][1]];
  u.text(text,240,164,22,'#fff3d4',700,'center',360);
 }
}
function line(u,pts,q=1){
 if(!pts)return;
 const c=u.ctx;c.save();c.globalAlpha*=q;
 const v=pts.map(p=>xy(...p));
 c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 for(const [w,hue] of [[20,'#ff8c1544'],[13,'#ffb715bb'],[8,'#ffdc00'],[4,'#ffffcd']]){c.strokeStyle=hue;c.lineWidth=w;c.stroke();}
 for(let i=1;i<pts.length-1;i++){
  const [x,y]=v[i];u.circle(x,y,10,'#ffda27','#fff9ce',3);u.img('paw',x,y,16);
 }
 const pos=(u.t*1.5)%(v.length-1),j=Math.floor(pos),f=pos-j;
 const [x,y]=v[j],[X,Y]=v[j+1];u.ray(x+f*(X-x),y+f*(Y-y),12,'white',.11);
 c.restore();
}
function glow(u,x,y){
 const l=48+2*Math.sin(u.t*5);
 for(const [w,color] of [[17,'#ffad1c39'],[11,'#ffb41088'],[8,'#ffdb0a'],[4,'#fffdb0']])u.rect(x-l,y-l,2*l,2*l,22,null,color,w);
 u.ray(x+l*.74,y-l*.95,9+Math.sin(u.t*4)*3,'#fffdf0',.1);
}
function bank(u,feed){
 u.img('cherry',240,cy+4,521,620);
 // 初盘刻意用外圈的一对做教学，返回推荐流后也要依据当前盘面取提示。
 const hint=s.seek||(feed&&s.pairs===0&&s.select<0?
  (s.level===0&&!s.shuffles&&route(s.board,16,19)?{a:16,b:19,path:route(s.board,16,19)}:move(s.board)):null);
 const chase=(u.t-s.shifting)/.3,fade=Math.pow(Math.max(0,1-chase),3);
 for(let i=0;i<20;i++){
  const [x,y]=xy(...grid(i));
  u.rect(x-50,y-47,100,101,22,'#46150787','#8e392936',1);
  if(s.board[i]<0){u.img('paw',x,y,37,0,0,.18);continue;}
  u.hit(x-53,y-53,106,106,()=>choose(u,i));
 }
 for(let i=0;i<20;i++){
  const id=s.board[i];if(id<0)continue;
  const [x0,y0]=xy(...grid(i)),old=s.prev?.[i]??-1,[x1,y1]=old>=0?xy(...grid(old)):[x0,y0];
  const isSelected=s.select===i,lit=hint&&(hint.a===i||hint.b===i);
  const wobble=s.wrong===i&&s.until-u.t>1.21?Math.sin(u.t*49)*6:0;
  const x=x0+(x1-x0)*fade+wobble, y=y0+(y1-y0)*fade-(isSelected?6:0);
  const z=u.down(x0-53,y0-53,106,106)?96:isSelected?110:lit?105+1.8*Math.sin(u.t*4):105;
  const reacts=(isSelected&&u.t-s.pulse<.28)||(!isSelected&&((u.t+id*.594+i*.717)%7.6)<.146&&u.t>.81);
  const icon=reacts&&u.has('wink'+id)?'wink'+id:'cat'+id;
  u.img(icon,x,y,z,0,isSelected?Math.sin(6*u.t)*.061:0);
  if(lit||isSelected)glow(u,x,y);
 }
 if(hint){
  // 连线只到猫牌边上，留出眼睛和表情。
  const p=hint.path;
  if(p&&p.length>=2){
   const r=p.map(v=>v.slice());
   for(const [i,j] of [[0,1],[r.length-1,r.length-2]]){
    for(let k=0;k<2;k++)r[i][k]+=.449*Math.sign(p[j][k]-p[i][k]);
   }
   line(u,r,.97);
  }
 }
 flash(u);
}
function flash(u){
 if(!s.flash)return;
 const {a,b,path,t,kind}=s.flash,p=(u.t-t)/.62;
 if(p<0||p>=1)return;
 line(u,path,Math.max(0,1-p*1.85));
 for(const i of [a,b]){
  const [x,y]=xy(...grid(i)),r=103*Math.max(.01,1-p*p*4.7);
  if(p<.46)u.img('cat'+kind,x,y,r,0,p*.6,1-p);
  for(let j=0;j<10;j++){
   const z=2*Math.PI*j/10+(i%3);
   const d=Math.sin(p*1.7)*(46+(j%4)*13);
   u.ray(x+Math.cos(z)*d,y+Math.sin(z)*d+p*p*40,(1-p)*(8+j%6),j%2?'#fff3a9':'#ffc326',p*.46);
  }
 }
}
function actions(u){
 const y=877;
 for(let i=0;i<3;i++){
  const x=80+160*i,dy=y+(u.down(x-75,y-58,150,125)?6:0);
  u.img('lacquer',x,dy+9,161,97);
  const mark=['star','sprig','paw'][i];u.img(mark,x,dy-27,i===1?75:56);
  u.ink(['提示','重排','猫册'][i],x,dy+24,28,'#fff8cb','#762108',4,2,122);
  u.hit(x-76,y-53,152,121,()=>{
   if(i===0)hint(u);else if(i===1)shuffle(u);else {u.sound('tap');s.page='book';}
  });
 }
}
function book(u,feed){
 u.img('cherry',240,469,511,735);
 u.ink('花房猫咪册',240,150,46,'#fff3bc','#7b3218',6,3);
 u.text('点亮后轻点猫牌，看它藏了什么',240,204,21,'#ffe6bf',700,'center',412);
 const open=Math.min(12,Math.max(u.best,s.seen));
 for(let i=0;i<12;i++){
  const x=83+i%4*105,y=290+Math.floor(i/4)*158;
  if(i<open){
   u.img('cat'+i,x,y,98);u.text(names[i],x,y+64,22,'#fff5d7',800);
   u.hit(x-51,y-54,102,137,()=>{show=i;petAt=-9;fromBonus=false;u.sound('kitten');s.page='profile';});
  }else{
   u.rect(x-45,y-45,90,90,21,'#622517','#bc653d',2);
   u.img('paw',x,y,56,0,0,.4);
   u.text('第 '+(i+1)+' 关',x,y+64,20,'#ffd9ab',600);
  }
 }
 if(open<12)u.text('已收集 '+open+' / 12',143,733,22,'#fff8db',800,'center',169);
 else{
  u.img('lacquer',143,734,189,80);u.text('全家福',143,731,25,'#fff5c6',800);
  u.hit(45,685,192,100,()=>{s.page='family';u.sound('flowers');});
 }
 u.img('lacquer',337,734,192,80);u.text('花房摆件',337,731,24,'#fff5c6',800);
 u.hit(244,685,191,100,()=>{initTurn('book');s.page='turn';u.sound('kitten');});
 cta(u,'回棋盘',()=>{s.page='board';u.sound('tap');if(feed)u.enter();});
}
function reward(u,feed){
 const d=Math.max(0,u.t-(s.flash?.t||0));
 u.img('cherry',240,457,498,680);
 u.ink(s.level===11?'花房大团圆':'本关完成',240,185,47,'#fff3b0','#7a3010',7,4);
 for(let i=0;i<3;i++){
  const v=Math.min(1,Math.max(.01,(d-.13*i)*3.6));
  u.img('star',240+100*(i-1),284-Math.sin(i*Math.PI/2)*22,101*v,0,(i-1)*.26,i<s.stars?1:.34);
 }
 u.fog(240,466,206,'#ffdd6480','#fff28b00');
 friend(u,s.level,240,449,250,u.t-petAt);
 u.hit(68,333,344,275,()=>{show=s.level;fromBonus=true;s.page='profile';petAt=u.t;u.sound('kitten');});
 u.img('sprig',119,592,86);u.img('sprig',361,592,86);
 u.ink(names[s.level],240,592,38,'#fff3d2','#802d12',5,3);
 u.text('点猫看名片',147,653,21,'#fff8e4',800);
 u.rect(226,626,174,54,21,'#fff0c4','#cb7832',2.5);
 u.text('转一转摆件',313,652,22,'#813114',800);
 u.hit(214,610,196,88,()=>{initTurn('won');s.page='turn';u.sound('kitten');});
 u.hit(57,610,156,85,()=>{show=s.level;fromBonus=true;s.page='profile';petAt=u.t;u.sound('kitten');});
 u.text('提示 '+s.hints+' 次    重排 '+s.shuffles+' 次    受阻 '+s.mistakes+' 次',240,708,21,'#ffdfba',700);
 for(let n=0;n<22;n++){
  const t=(d*(.35+n%3*.067)+n*.421)%1;
  const x=240+Math.sin(n*17.47)*(190+40*Math.sin(t*6));
  if(Math.abs(x-240)>137)u.ray(x,36+717*t,2+5*Math.sin(t*3.14),'#fff1c0',n+t*8);
 }
 if(feed)cta(u,'继续闯关',()=>{u.sound('good');reset(u,(s.level+1)%12);u.enter();});
 else {
  const y=883;
  u.img('lacquer',85,y,164,90);u.ink('重玩',85,y-3,29,'#ffe6be','#793219',4,3);
  u.hit(3,821,162,130,()=>{u.sound('tap');reset(u,s.level);});
  u.img('jade',317,y,316,103);u.ink(s.level===11?'再来一轮':'下一关',292,y-7,35,'#fff8d1','#17482c',5,3,186);
  u.hit(169,821,308,130,()=>{u.sound('tap');reset(u,(s.level+1)%12);});
 }
}
function profile(u,feed){
 portrait(u,show,levels[show][0],u.t-petAt);
 u.hit(80,258,320,321,()=>{u.sound('kitten');petAt=u.t;});
 const open=Math.min(12,Math.max(s.seen,u.best));
 if(!fromBonus&&open>1){
  for(let d of [-1,1]){
   const x=240+d*183,y=421;
   u.circle(x,y,27,'#fff7da','#cb843b',2);
   u.line(x+5*d,y,x-5*d,y-10,'#8e4119',4);u.line(x+5*d,y,x-5*d,y+10,'#8e4119',4);
   u.hit(x-46,y-46,92,92,()=>{show=(show+open+d)%open;u.sound('tap');petAt=-9;});
  }
 }
 if(feed){cta(u,'继续查看',()=>{u.enter();u.sound('tap');});return;}
 const y=887;
 u.img('lacquer',101,y,197,96);u.ink(fromBonus?'回结算':'回猫册',101,y-5,28,'#ffe6be','#793219',4,3);
 u.hit(3,826,193,121,()=>{s.page=fromBonus?'won':'book';petAt=-9;u.sound('tap');});
 u.img('jade',341,y,272,97);
 u.ink(fromBonus?s.level===11?'全家福':'下一关':'回玩本关',313,y-6,31,'#fff5cb','#195136',4,3,158);
 u.hit(204,826,271,121,()=>{
  if(fromBonus&&s.level===11){s.page='family';u.sound('flowers');}
  else{reset(u,fromBonus?s.level+1:show);u.sound('good');}
 });
}
function family(u,pure,feed){
 garden(u,11);
 const y=pure?75:9;
 u.rect(2,y,476,791,30,'#783833e8','#f9cf8d',4);
 u.rect(10,y+8,460,775,26,null,'#d59459',2);
 u.ink('花房全家福',240,y+62,40,'#fff3bc','#7b3218',6,3);
 u.text('十二位小伙伴   /   全部相遇',240,y+121,22,'#fff2d4',700);
 for(let i=0;i<12;i++){
  const x=93+i%3*147,Y=y+211+149*Math.floor(i/3);
  friend(u,i,x,Y,133,10,pure);u.text(names[i],x,Y+67,19,'#ffe4be',700);
 }
 if(!pure)cta(u,'回猫册',()=>{s.page='book';u.sound('tap');if(feed)u.enter();});
}
export function canExport(){return s.page==='turn'?(s.seen>0||earned):['profile','won','family'].includes(s.page);}
export function drawCard(u){
 if(s.page==='turn')return printTurn(u);
 if(s.page==='family')return family(u,true,false);
 const n=s.page==='won'?s.level:show;
 garden(u,n);portrait(u,n,levels[n][0],12,true);
}
export function paint(u,feed){
 earned=u.best>0;
 if(s.page==='turn'){turn(u,feed,s.seen>0||earned,()=>{s.page=turnOrigin();});return;}
 if(s.page==='family'){family(u,false,feed);return;}
 backdrop(u);
 if(s.page==='profile'){profile(u,feed);return;}
 hud(u);
 if(s.page==='book'){book(u,feed);return;}
 if(s.page==='won'){reward(u,feed);flash(u);return;}
 bank(u,feed);head(u,feed);
 if(feed){
  strip(u,s.until>u.t?s.feedback:s.select>=0?'再点一只「'+names[s.board[s.select]]+'」':'点两只相同的猫，最多转两个弯');
  cta(u,s.pairs||s.select>=0?'继续闯关':u.best>0&&u.best<12?'继续闯关':'开始闯关',()=>{
    if(!s.pairs&&!s.shuffles&&!s.hints&&s.select<0&&s.level===0&&!s.seen&&u.best>0&&u.best<12)reset(u,u.best);
    u.sound('good');u.enter();
  });
 }else actions(u);
}
