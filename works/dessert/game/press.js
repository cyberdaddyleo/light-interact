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
 // 甜品小票
 u.fill('#f6b9a6');
 for(let i=-9;i<=19;i++){
  u.rect(i*37,u.top,14,u.bottom-u.top,0,'#fff2e24f');
  u.rect(u.left,i*66,u.right-u.left,26,0,'#fff2e243');
 }
 u.rect(14,28,452,900,0,card);
 for(let n=0;n<24;n++)for(let y of [28,928])u.circle(23.5+n*18.8,y,9.4,card);
 u.text('PETIT SUCRE   /   今日限定',240,76,20,accent,800);
 drawImage(u,r.index,33,117,414,319);
 bigTitle(u,r.name,492,44);
 u.text(r.title,240,546,22,accent,800);
 dash(u,35,447,588);
 entry(u,'店址',pick(0),635);
 entry(u,'新口味',pick(1),690);
 entry(u,'小心思',pick(6),745);
 dash(u,35,447,792);
 u.text('谢谢光临',39,852,26,ink,900,'left');u.text('甜度  '+r.code,40,890,16,accent,600,'left');
 roundel(u,376,850,'出炉啦',accent,card,.17);
}
