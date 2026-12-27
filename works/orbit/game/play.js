import {launch,available,proceed,section,outcomes} from './mission.js';
const dark=edition.palette[0],steel=edition.palette[1],white=edition.palette[2],ice=edition.palette[3],orange=edition.palette[4],lime='#ffe3a7',platinum='#365364';
let s=launch(),history=[],intro=false,book=false,at=-2,mask=0,review=-1;
function step(u,k){
 history.push(s);s=proceed(s,k);at=u.t;
 if(s.end>=0){mask|=1<<s.end;u.record(mask);u.sound(s.end===5?'bad':'win');}
 else u.sound(s.step===1&&s.radar||s.step===3?'comm':'tap');
}
function previous(u){
 if(history.length)s=history.pop();
 book=false;review=-1;at=u.t;u.sound('comm');
}
function reset(u){
 intro=book=false;review=-1;history=[];s=launch();at=u.t;u.sound('comm');
}
function plate(u,i,x,y,w,h,z){
 u.photo(i<4?'A':'B',x,y,w,h,i===3?.39:.5,i===0?.37:i===6?.215:i===1?.49:.5,i%4,2,2,z);
}
function hud(u,shot){
 const w=u.right-u.left,b=420;
 u.fill(dark);
 // 左右的细刻线延伸到不同屏幕的出血区域
 for(let i=0;i<16;i++){
  const y=496+i*31;
  for(let k of [-1,1])u.line(240+k*259,y,240+k*(i%4===0?290:270),y,'#122733',1.7);
 }
 plate(u,shot,u.left,u.top,w,b-u.top,1.037+.014*Math.sin(.59*u.t));
 if(shot!==0&&shot!==6){
  for(let i=0;i<12;i++){
   const x=82+i*29;
   u.line(x,362,x,362+(i%3===0?11:6),'#c0e2f59b',1.7);
  }
 }
 if(shot===2&&s.radar){
  const y=76+((u.t*96)%273);
  u.rect(u.left,y-22,w,22,0,'#62eee32a');
  u.line(u.left,y,u.right,y,'#76ede8b0',2);
 }
 const a=u.t-at;
 if(a<.25&&a>=0){
  u.rect(u.left,u.top,w,b-u.top,0,'rgba(61,142,169,'+(.5-a*2)+')');
  u.line(u.left,u.top+(b-u.top)*a*4,u.right,u.top+(b-u.top)*a*4,ice,2);
 }
 u.line(u.left,b,u.right,b,'#82acb8',1.2);
 u.poly([[u.left,361],[167,361],[202,389],[u.right,389],[u.right,449],[u.left,449]],dark);
 u.line(168,361,202,389,platinum,2);u.line(202,389,u.right,389,platinum,2);
}
function tag(u,str,back=false,small=false){
 if(small){u.rect(6,10,116,47,4,'#06121dbd','#aaccce84',1);u.text(str,64,33,19,white,800);return;}
 u.rect(6,10,188,49,4,'#06121dce','#aaccce84',1);
 for(let i=0;i<4;i++){
  const h=6+Math.sin(i+u.t*6)*4+i*4;
  u.rect(23+i*6,36-h/2,3.3,h,1.6,ice);
 }
 u.text(str,113,34,19,white,800,'center',124);
 if(back){
  u.rect(354,9,118,58,6,u.down(348,0,130,95)?'#304256':'#06121ddb','#c9e4e5a8',1.2);
  u.text('回退一幕',413,37,21,white,700);
  u.hit(348,0,130,95,()=>previous(u));
 }
}
function meter(u,left,label,value,total,color){
 const x=left+61;
 u.text(label,left,435,21,white,600,'left');
 u.text(value,left+215,434,27,white,900,'right');
 for(let i=0;i<total;i++){
  const step=132/total;
  u.rect(x+i*step,425,step-3.3,21,1,i<value?color:'#2a414e');
 }
}
function control(u,j,label,badge,fn,hot=false,locked=false){
 const x=7,y=708+j*119,w=466,h=106,d=u.down(x,y,w,h)?5:0;
 const c=locked?'#fd9075':hot?dark:white,tone=locked?'#341e1b':hot?orange:'#142838';
 const l=y+6+d,r=l+91;
 u.poly([[x,l],[x+w-16,l],[x+w,l+16],[x+w,r],[x+16,r],[x,r-16]],tone,locked?'#a44830':hot?'#ffb679':'#4e7486',1.5);
 for(let i=0;i<3;i++)u.line(x+16+i*6,l+34,x+12+i*6,l+55,hot?'#81391b':platinum,2.4);
 u.ink(label,x+43,l+44,25,c,null,0,0,239,800,'left');
 u.text(badge,x+w-18,l+44,21,hot?'#512510':locked?'#ffc795':ice,700,'right',165);
 u.hit(x,y,w,h,fn);
}
function content(u,feed){
 const call=feed&&intro,replay=!feed&&review>=0;
 const [title,shot,lines]=call?['收到定位',2,['“就在那条背光的山谷，能看见吗？”','图上的暗线是近道，需要雷达确认。','开车返程，至少要三格电和三格光。']]:feed?section(launch()):replay?outcomes[review]:section(s);
 const end=replay?review:s.end,done=end>=0&&!feed,canBack=!feed&&!replay&&!done&&history.length>0;
 hud(u,shot);
 tag(u,feed?'SOS  /  07':replay?'任务回顾':done?'任务记录':'LUNA  /  07',canBack,shot===6);
 u.text(feed?'北陆站':done?'结局   0'+(end+1):'阶段   0'+(s.step+1),12,390,21,orange,900,'left');
 if(replay||feed&&history.length){
  u.text(replay?'航行日志      /      月面救援':'任务记录已保留   /   进入后继续',240,438,23,ice,600);
 }else{
  meter(u,14,'电量',s.energy,9,ice);
  meter(u,250,'日照',s.light,8,lime);
 }
 u.line(14,474,467,474,platinum,1.4);
 u.ink(title,13,521,44,white,null,0,0,443,900,'left');
 for(let i=0;i<3;i++)u.text(lines[i],14,583+i*41,24.5,i?'#ccdde2':white,600,'left',452);
 if(feed){
  control(u,0,call?'返回呼救画面':'接收求救坐标',call?'SOS':'监听信号',()=>{intro=!intro;at=u.t;u.sound('comm');});
  control(u,1,history.length||book?'继续救援记录':'进入驾驶舱','6 个结局',()=>{u.sound('comm');intro=false;u.enter();},true);
 }else if(done){
  const n=outcomes.filter((_,i)=>(mask|u.best)&1<<i).length;
  control(u,0,replay?'重新出发':'回到上个决定',replay?'清空本局':'回退一幕',()=>replay?reset(u):previous(u));
  control(u,1,'打开航行日志',n+' / 6',()=>{book=true;review=-1;u.sound('tap');},true);
 }else{
  available(s).forEach(([label,e,l],i)=>{
   const risk=e>s.energy||l>s.light;
   const badge=e||l?'电 -'+e+'   光 -'+l:'不耗资源';
   control(u,i,label,badge,()=>step(u,i),i===1,risk);
  });
 }
}
function journal(u){
 const seen=mask|u.best;u.fill(dark);
 u.text('LUNA 07    /    北陆站',14,27,20,ice,700,'left');
 u.ink('航行日志',14,84,42,white,null,0,0,457,900,'left');
 outcomes.forEach(([name,f],i)=>{
  const x=7+(i%2)*238,y=148+Math.floor(i/2)*211;
  const on=!!(seen&1<<i);
  u.rect(x,y,227,195,6,'#142531',platinum,1);
  if(on)plate(u,f,x+5,y+5,217,128,1.045);
  else{
   u.circle(x+112,y+68,33,null,platinum,2);
   u.circle(x+112,y+68,22,null,'#234252',1.3);
   u.text('?',x+112,y+67,26,steel,700);
  }
  u.text('0'+(i+1),x+13,y+163,17,on?orange:steel,800,'left');
  u.text(on?name:'尚未经历',x+128,y+162.5,23,on?white:steel,700);
  if(on)u.hit(x,y,227,195,()=>{review=i;book=false;at=u.t;u.sound('comm');});
 });
 u.text('选一张照片重温结局',240,797,21,steel);
 control(u,1,'重启救援任务','再次出发',()=>reset(u),true);
}
export function paint(u,feed){
 if(book&&!feed)journal(u);else content(u,feed);
}
