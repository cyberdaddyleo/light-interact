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
 // 片名由最后一题的海报文案与主类型共同决定。
 const names=[['第七个清晨','门后的灯火','沙海回声'],['未到场的人','等你回来','归途很远'],['逃离七号公路','穿越灯火','天亮之前'],['消失的群演','灯还亮着','沿途有戏']];
 const title=names[r.index][S.selections[8]];
 cover(u,r.index,506,false);
 u.text('A  FILM  BY  YOU',21,555,19,accent,800,'left');
 u.text('NO. '+r.code,458,555,19,accent,700,'right');
 u.ink(title,16,636,55,ink,null,0,0,444,900,'left');
 u.text('“'+pick(8)+'。”',20,711,27,accent,700,'left',445);
 u.line(19,757,461,757,shadow,3);u.line(19,753,461,753,'#6d7681',1);
 u.text('主演    /    '+r.name,22,801,23,ink,700,'left');
 u.text('开场    /    '+pick(0),22,855,23,ink,600,'left',429);
 u.text('对白    /    '+pick(5),22,908,23,ink,600,'left',429);
}
