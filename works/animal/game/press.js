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
 // 森林图鉴
 backdrop(u);
 u.rect(7,17,466,922,23,null,accent,2.3);
 u.rect(14,24,452,908,18,null,accent+'77',1.3);
 stripe(u,67,'森林图鉴   /   0'+(r.index+1));
 drawImage(u,r.index,32,108,416,416);
 for(let x of [31,449])for(let y of [108,524])u.ray(x,y,14,accent);
 bigTitle(u,r.name,592,47);
 u.text(r.title,240,657,24,accent,800);
 u.wrap(r.desc,240,714,23,ink,398,36,600);
 dash(u,41,440,795,accent+'6e');
 u.text('我想为森林留下',240,831,19,accent,600);
 u.ink(pick(8),240,881,26,ink,null,0,0,399,800);
}
