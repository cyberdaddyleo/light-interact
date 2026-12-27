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
 // 五支色样与画面
 backdrop(u);u.text('COLOUR DIARY',12,46,22,ink,900,'left');u.text(r.code,464,46,21,ink,600,'right');
 u.line(10,83,470,83,ink,2);
 drawImage(u,r.index,9,107,462,393);
 r.colors.forEach((v,j)=>{u.rect(9+j*92.3,500,92.7,118,0,v);u.text(v,55+j*92.3,651,16.5,ink,700,'center',90);});
 u.ink(r.name,9,741,48,ink,null,0,0,456,900,'left');
 u.text(r.title,12,808,24,accent,700,'left');
 u.line(10,859,470,859,ink,1.5);
 u.text('暖色  '+r.counts[0]+'      冷色  '+r.counts[1]+'      中性  '+r.counts[2],13,910,21,ink,700,'left');
 for(let i=0;i<5;i++)u.circle(364+i*22,910,14,r.colors[i],paper,2);
}
