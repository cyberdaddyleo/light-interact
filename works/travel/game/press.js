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
 // 旅行明信片
 backdrop(u);
 for(let side of [-1,1])for(let i=0;i<27;i++)u.poly([[240+side*224,18+i*35],[240+side*234,9+i*35],[240+side*234,32+i*35],[240+side*224,41+i*35]],i%2?accent:ink);
 u.text('POST CARD     /     '+d.cert,240,44,20,ink,800);
 drawImage(u,r.index,30,83,420,389);
 roundel(u,377,474,'单程票','#99412a',paper,-.28);
 u.ink(r.name,31,550,43,ink,null,0,0,404,900,'left');
 u.text(r.title,32,608,24,accent,800,'left');
 dash(u,31,450,655);
 u.text('随手拍下',35,698,18,accent,700,'left');u.text(pick(5),444,699,22,ink,600,'right',293);
 u.text('带回家',35,753,18,accent,700,'left');u.text(pick(6),444,753,22,ink,600,'right',293);
 u.line(31,803,449,803,shadow,2);
 u.text('「'+pick(8)+'」',240,862,27,ink,800,'center',410);
 u.text('旅途小记    /    '+r.code,240,919,17,accent,600);
}
