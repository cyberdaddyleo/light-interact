import {names,notes,tasks,mod,phase,position} from './lunation.js';
const ivory=edition.palette[0],gold=edition.palette[1],ice=edition.palette[2],dark=edition.palette[3],blue=edition.palette[4],grid='#4c7194';
let p=edition.profile.first,tab=0,auto=false,tick=0,slide=-5,dir=0,quiz=0,chosen=-1,score=0,marks=[],pick=2;
function heading(u,t,extra){
 u.ink(t,8,34,35,ivory,dark,2,0,323,900,'left');
 u.text(extra,472,37,18,ice,700,'right',145);
 u.line(8,80,471,80,grid,1.4);
 u.ray(240,80,8,gold);
}
function action(u,x,y,w,text,fn,hot=false){
 const k=u.down(x,y,w,103)?4:0;
 const fill=hot?gold:blue,fg=hot?dark:ivory;
 u.rect(x,y+k+6,w,88,15,fill,hot?'#ffe8b2':grid,1.9);
 u.rect(x+6,y+k+12,w-12,76,10,null,hot?'#b38e50':'#2b4c6e',1.4);
 u.ink(text,x+w/2,y+k+48,w<174?22:25,fg,null,0,0,w-19,800);
 u.hit(x,y,w,103,fn);
}
function set(u,i){dir=i;slide=u.t;auto=false;p=mod(p+i);u.sound('tap');}
function globe(u,i,x,y,r,f,zoom=1){
 const w=r*2;
 u.fog(x,y,r*1.47,'#509cea41');
 for(let j=0;j<64;j++){
  const a=Math.PI*j/32,r0=r+6,r1=r+(j%8===0?18:j%4===0?13:9);
  const X=Math.sin(a),Y=-Math.cos(a);
  u.line(x+r0*X,y+r0*Y,x+r1*X,y+r1*Y,j%8===0?gold:grid,j%8===0?2:1.2);
 }
 u.circle(x,y,r+4,null,'#6f93b8',1.3);
 u.circle(x,y,r-3,'#0c1629');
 u.img('m'+f,x,y,w*zoom);
 const a=Math.PI*i/4;
 u.ray(x+(r+18)*Math.sin(a),y-(r+18)*Math.cos(a),9,gold);
}
function sky(u){
 u.bg();
 for(let j=0;j<17;j++){
  const x=(j*97.13)%(u.right-u.left)+u.left;
  const y=(j*117.13)%661-64;
  const r=2.9+Math.sin(u.t*1.42+j)*1.44;
  u.ray(x,y,r,j%2?ice:ivory);
 }
}
function animate(u,feed){
 if(auto&&(feed||tab===0)&&u.t-tick>=1.8){p=mod(p+1);slide=tick=u.t;dir=1;}
 const dt=Math.min(1,(u.t-slide)/.32);
 return (4*p-dir*Math.round(4*(1-dt))+32)%32;
}
function start(u){
 quiz=0;chosen=-1;marks=[];score=0;pick=tasks[0][1];tab=2;auto=false;u.sound('chime');
}
function home(u,feed){
 const f=animate(u,feed),s=phase(p);
 heading(u,'月相观测台','北半球示意');
 globe(u,p,240,270,149,f);
 u.ink(names[p],240,475,43,ivory,dark,3,0,355,900);
 u.text('月龄约 '+s.days+' 天      /      亮面约 '+s.lit+'%',240,536,23,gold,800);
 action(u,7,577,147,'上一相',()=>set(u,-1));
 action(u,166,577,148,auto?'暂停演示':'自动演示',()=>{auto=!auto;tick=u.t;u.sound('tap');},true);
 action(u,326,577,147,'下一相',()=>set(u,1));
 notes[p].forEach((s,i)=>u.ink(s,240,731+38*i,24,ivory,dark,3,1,455,600));
 if(feed){
  action(u,7,837,466,tab===0?'看轨道  /  挑战月相小测':'回到观测记录',()=>{auto=false;if(tab===0)tab=1;u.sound('chime');u.enter();},true);
 }else{
  action(u,7,837,223,'俯视轨道',()=>{tab=1;auto=false;u.sound('tap');});
  action(u,244,837,229,'月相小测',()=>start(u),true);
 }
}
function orbit(u){
 heading(u,'月球在何处？','北极上空俯视');
 u.circle(207,309,156,null,grid,2);
 u.circle(207,309,143,null,'#5f9ae21f',1.3);
 u.fog(494,309,134,'#ff8d2e90');
 u.circle(524,309,91,'#f99740');
 u.circle(524,309,81,'#ffdc79');
 u.text('阳光',431,186,19,gold,700);
 for(let y of [246,311,379]){
  const x0=y===311?382:338;
  u.line(441,y,x0,y,gold,1.8);
  u.poly([[x0-11,y],[x0+3,y-4],[x0+3,y+4]],gold);
 }
 const [x,y]=position(p);
 u.line(207,309,x,y,'#ffe598b2',1.5);
 u.img('earth',207,309,91);
 u.ink('地球',207,377,19,ice,dark,2.6);
 for(let i=0;i<8;i++){
  const [cx,cy]=position(i),on=i===p;
  if(on){u.circle(cx,cy,32,'#0c243b',gold,2.6);u.img('m8',cx,cy,52);}
  else{
   u.circle(cx,cy,20,blue,grid,1.5);u.circle(cx,cy,6,ice);
  }
  u.hit(cx-45,cy-45,90,90,()=>{p=i;slide=-10;u.sound('tap');});
 }
 u.text('点八个位置看月相   ·   距离和大小未按比例',240,533,20,ice,600,'center',455);
 u.rect(7,575,466,212,19,'#0d2039ea',grid,1.6);
 u.img('m'+4*p,113,681,163);
 u.text('从地球上看',221,623,20,ice,600,'left');
 u.ink(names[p],219,676,33,ivory,null,0,0,224,900,'left');
 u.text('亮面约 '+phase(p).lit+'%',221,733,21,gold,700,'left');
 action(u,7,837,223,'回到观测台',()=>{tab=0;u.sound('tap');});
 action(u,244,837,229,'月相小测',()=>start(u),true);
}
function exercise(u){
 const n=tasks.length;
 if(quiz===n){
  heading(u,'观测记录','最佳 '+u.best+' / 6');
  u.ink('答对 '+score+' 题',240,157,42,ivory,dark,2);
  u.text('一次朔望月约 29.5 天',240,226,22,gold,700);
  marks.forEach(([i,ok],n)=>{
   const x=82+n%3*158,y=367+Math.floor(n/3)*219;
   u.rect(x-71,y-99,142,191,14,blue,ok?'#42c7ad':'#f2996c',1.6);
   u.img('m'+4*i,x,y-31,104);u.text(names[i],x,y+39,22,ivory,800);
   u.text(ok?'答对了':'再看一遍',x,y+72,17,ok?'#68efd0':'#fec490',600);
   u.hit(x-71,y-99,142,191,()=>{p=i;slide=-10;tab=0;u.sound('tap');});
  });
  u.ink('点月相图，回到对应的观测位置',240,749,22,ice,dark,3);
  action(u,7,837,223,'回到观测台',()=>{tab=0;u.sound('tap');});
  action(u,244,837,229,'再测一次',()=>start(u),true);return;
 }
 const [i,,prompt,why]=tasks[quiz],shown=chosen<0?pick:i;
 heading(u,'月相小测    '+(quiz+1)+' / 6','');
 u.rect(351,9,119,51,24,blue,grid,1.5);
 u.text('回观测台',410,34,20,ivory,700);
 u.hit(346,0,129,92,()=>{tab=0;u.sound('tap');});
 u.ink(prompt,240,138,28,ivory,null,0,0,458);
 globe(u,shown,240,355,141,4*shown);
 u.ink(names[shown],240,561,36,ivory,dark,3);
 if(chosen<0){
  action(u,9,617,225,'上一相',()=>{pick=mod(pick-1);u.sound('tap');});
  action(u,247,617,224,'下一相',()=>{pick=mod(pick+1);u.sound('tap');});
  u.ink('先切换月相，再提交上图',240,769,22,ice,dark,2);
  action(u,7,837,466,'提交观察',()=>{
   chosen=pick;const ok=pick===i;marks.push([i,ok]);if(ok)score++;
   u.sound(ok?'good':'bad');
  },true);
 }else{
  u.ink(chosen===i?'答对了':'你选了'+names[chosen]+'，上图为正确答案',240,649,26,chosen===i?'#69ebd6':'#ffb489',dark,3);
  u.wrap(why,240,724,23,ivory,436,33,600);
  action(u,7,837,466,quiz===5?'查看观测记录':'下一题',()=>{
   quiz++;chosen=-1;
   if(quiz<6){pick=tasks[quiz][1];u.sound('tap');}
   else{u.record(score);u.sound('win');}
  },true);
 }
}
export function paint(u,feed){
 sky(u);
 if(feed||tab===0)home(u,feed);
 else if(tab===1)orbit(u);
 else exercise(u);
}
