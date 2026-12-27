import {data as d} from './content.js';
import {S} from './score.js';
import {ink,paper,accent,cta,onCta,card,label,shadow,k,radius,backdrop,cover,drawImage,stripe,bigTitle,heart} from './style.js';
const pick=n=>d.questions[n][S.selections[n]+1];
function dash(u,x,X,y,c=accent){
 for(let i=x;i<X-5;i+=15)u.line(i,y,i+7,y,c,1.55);
}
function roundel(u,x,y,word,col,light,rot=-.15){
 const c=u.ctx;
 c.save();c.translate(x,y);c.rotate(rot);
 u.circle(0,0,54,light,col,4);
 u.circle(0,0,47,null,col,1.5);
 u.ray(0,-29,8,col,0,5,.5);u.text(word,0,-1,21,col,800,'center',84);
 u.ray(0,29,8,col,0,5,.5);
 c.restore();
}
function tag(u,t,x,y,fg,bg,w=135){
 u.rect(x-w/2,y-20,w,40,20,bg);
 u.text(t,x,y-1,19,fg,700,'center',w-10);
}
function entry(u,title,val,y,c=accent){
 u.text(title,38,y,18,c,800,'left',92);u.text(val,440,y,23,ink,800,'right',300);
}
function duet(u,r,y){
 const yes=r.same.findIndex(Boolean),no=r.same.indexOf(false);
 r.same.forEach((ok,i)=>{
  const x=57+61*i;
  u.circle(x,y,23,ok?cta:card,ok?cta:accent+'89',1.8);
  if(ok)heart(u,x,y,11,onCta);else u.text(i+1,x,y,19,label,800);
  u.text(d.axes[i],x,y+50,17,ink,600,'center',58);
 });
 u.text(yes>=0?'我们都选了「'+pick(yes)+'」':'第一道就不同，好奇你怎么想？',240,y+119,23,ink,700,'center',423);
 u.text(no>=0?'下次聊聊「'+d.axes[no]+'」这道题':'七次选择，七次不约而同',240,y+163,19,accent,600,'center',435);
}

export function printCard(u,r){
 // 市集工作人员胸牌
 u.fill('#245594');
 for(let i=-900;i<1300;i+=58)u.line(-180,i,710,i+890,'#2962a7',12);
 u.rect(8,22,464,915,32,paper,ink,5);
 u.rect(153,43,174,25,13,'#235392',ink,3);
 u.ink('市集工作证',32,119,42,ink,null,0,0,320,900,'left');
 u.text('STAFF',444,119,23,accent,900,'right');
 u.rect(28,172,424,379,2,ink);drawImage(u,r.index,33,177,414,369);
 roundel(u,390,541,'上岗啦',ink,'#ffdc42',.18);
 u.text(d.english,35,589,19,accent,800,'left');
 u.ink(r.name,33,659,48,ink,null,0,0,417,900,'left');
 u.text(r.title,35,718,26,accent,700,'left');
 dash(u,35,446,759,ink);
 entry(u,'开工',pick(0),803);
 entry(u,'收摊',pick(6),851);
 u.rect(32,888,416,19,2,ink);
 for(let i=0;i<15;i++)u.line(47+27*i,891,38+27*i,905,paper,5);
}
