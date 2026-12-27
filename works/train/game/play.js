import {nodes,ends,next} from './story.js';
const night=edition.palette[0],red=edition.palette[1],cream=edition.palette[2],steel=edition.palette[3],amber=edition.palette[4],blue='#7dd6d0';
let id='call',inspect=false,has=false,album=false,at=-8,last=0,mask=0,stack=[];
function go(u,k){
 const prev=id;
 stack.push({id,has});
 id=next(id,k,has);
 has=has||id==='ticket';
 if(id[0]==='E'){
  mask|=1<<Number(id[1]);u.record(mask);u.sound(id==='E0'||id==='E4'?'win':'phone');
 }else u.sound(id==='ticket'||id==='give'?'whizz':prev==='call'?'phone':'tap');
 at=u.t;
}
function restart(u,fromFeed=false){
 id='call';has=inspect=album=false;stack=[];at=u.t;u.sound('phone');if(fromFeed)u.enter();
}
function back(u){
 if(!stack.length)return restart(u);
 const x=stack.pop();id=x.id;has=x.has;at=u.t;u.sound('whizz');
}
function rain(u,yEnd,bright){
 const w=u.right-u.left,H=yEnd-u.top+15;
 for(let j=0;j<64;j++){
  const h=6+(j%5)*4;
  const x=u.left+((j*127.3+u.t*(9+j%7))%w),y=u.top+((j*91.89+u.t*(159+j%7*23))%H)-22;
  u.line(x,y,x-1.2,Math.min(y+h,yEnd),bright?'#bad3d043':'#a0dbdf24',j%3===0?1.2:.71);
 }
}
function film(u,frame){
 u.fill(night);const yEnd=492;
 const age=u.t-at;
 const wide=u.right-u.left;
 u.photo(frame<4?'A':'B',u.left,u.top,wide,yEnd-u.top,.48,.45,frame%4,2,2,1.026+.016*Math.sin(.46*u.t));
 if(frame!==1&&frame!==5&&frame!==6)rain(u,424,frame===2||frame===0);
 for(let j=0;j<24;j++){
  const a=Math.min(1,.04+j*.044);
  u.rect(u.left,318+j*7.4,wide,7.65,0,'rgba(7,20,25,'+a+')');
 }
 if(age>=0&&age<.27)u.rect(u.left,u.top,wide,yEnd-u.top,0,'rgba(7,20,25,'+(.47-.47*age/.27)+')');
}
function label(u,time,tag){
 u.rect(5,8,121,42,21,'#06151bdd');
 u.circle(25,29,5,Math.sin(u.t*3)>.43?'#ffcc99':'#f6504b');
 u.text(time,78,28,20,'#fff5df',700);
 u.rect(310,8,166,42,21,'#06151bbb');
 u.text(tag,393,28,18,cream,700,'center',155);
}
function title(u,ticker,txt,body){
 u.rect(12,378,5,22,2,red);
 u.ink(ticker,28,387,20,amber,night,3,1,435,700,'left');
 u.ink(txt,12,450,46,cream,night,3,1,458,900,'left');
 u.line(15,495,466,495,'#344549',1.4);
 for(let j=0;j<3;j++)u.text(body[j]||'',15,540+j*43,26,j===0?cream:'#d8e3e1',j===0?800:500,'left',451);
}
function action(u,txt,j,on,f){
 const x=7,y=673+j*120,w=466,h=105,k=u.down(x,y,w,h)?4:0;
 u.rect(x,y+6+k,w,h-14,15,on?red:'#11262d',on?'#f76b4f':'#65858c',1.7);
 u.text(j?'B':'A',43,y+52+k,21,on?'#ffdfc5':blue,900);
 u.line(70,y+32+k,70,y+73+k,on?'#f99076':'#39515a',1.5);
 u.text(txt,93,y+51+k,25,cream,800,'left',339);
 u.line(430,y+44+k,438,y+52+k,cream,2.2);u.line(430,y+60+k,438,y+52+k,cream,2.2);
 u.hit(x,y,w,h,f);
}
function story(u,feed){
 const ended=id[0]==='E',e=ended?Number(id[1]):-1;
 const phase=feed&&inspect;
 const n=phase?nodes.ticket:ended?null:nodes[id];
 const shot=ended&&!phase?ends[e][0]:n[0];
 const count=ends.reduce((a,_,i)=>a+Number(!!((u.best|mask)&(1<<i))),0);
 film(u,shot);
 label(u,ended&&!phase?'00:02':n[1],phase?'线索 / 旧票':ended?'已收集 '+count+' / 5':has?'随身 · 旧车票':'悬疑 / 5 个结局');
 const kicker=phase?'EVIDENCE    /    车票背面':ended?'结局 0'+(e+1)+'    /    05':id==='call'?'第三站台     ·     连夜大雨':'第三站台    /    第 '+(stack.length+1)+' 镜';
 title(u,kicker,ended&&!phase?ends[e][1]:n[2],ended&&!phase?ends[e][2]:n[3]);
 if(feed){
  action(u,inspect?'放下车票':id==='call'?'查看旧票上的线索':'回看旧车票',0,false,()=>{inspect=!inspect;at=u.t;u.sound('whizz');});
  action(u,id==='call'?(inspect?'带上旧票，走进故事':'接起电话'):'继续刚才的故事',1,true,()=>{
   if(inspect&&id==='call'){stack=[{id:'call',has:false}];id='ticket';has=true;}
   inspect=false;u.sound('phone');u.enter();
  });
 }else if(ended){
  action(u,stack.length?'回到上一个选择':'重新接听来电',0,false,()=>back(u));
  action(u,'查看结局册   '+count+' / 5',1,true,()=>{album=true;u.sound('whizz');});
 }else{
  for(let k=0;k<2;k++){
   const line=(id==='case'&&k===0&&!has)?'把信寄到一年前的电话亭':n[4+k][0];
   action(u,line,k,k===0,()=>go(u,k));
  }
 }
 u.text(ended?'LAST CALL     /     终章':'LAST CALL     /     午夜档',240,932,17,steel,700);
}
function collection(u){
 u.fill(night);
 u.text('第三站台  /  结局册',18,53,36,cream,900,'left');
 const c=u.best|mask;
 ends.forEach(([frame,name],i)=>{
  const on=(c&(1<<i))!==0,y=118+i*133;
  u.rect(7,y,466,119,13,on?'#122d33':'#0c1f26');
  if(on)u.photo(frame<4?'A':'B',16,y+9,130,101,.5,.51,frame%4,2,2,1.037);
  else{
   u.rect(16,y+9,130,101,7,'#183038');
   u.text('?',81,y+56,39,'#677f84',700);
  }
  u.text('END  0'+(i+1),169,y+33,19,on?amber:steel,800,'left');
  u.text(on?name:'未发现的结局',169,y+77,26,on?cream:'#91a5ac',800,'left',267);
  if(on)u.hit(8,y,464,119,()=>{album=false;stack=[];id='E'+i;at=u.t;u.sound('tap');});
 });
 action(u,'回电话亭，重新开始',1,true,()=>restart(u));
 u.text('点亮过的结局可以重看',240,934,18,steel);
}
export function paint(u,feed){if(album&&!feed)collection(u);else story(u,feed);}
