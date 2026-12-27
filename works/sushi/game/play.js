import {dishes,orders,perks,names,price} from './menu.js';
const red=edition.palette[0],coffee=edition.palette[1],cream=edition.palette[2],gold=edition.palette[3],teal=edition.palette[4],white='#fffdf0';
function start(){
 return {day:0,i:0,index:0,coins:0,earned:0,perfect:0,allPerfect:0,streak:0,fault:0,days:[],perks:[],stage:'shop',hit:-10,fail:-1,arrival:-2,transaction:null,guest:-1,bonus:0};
}
const s=start();
function bg(u){
 u.bg();const t=u.t;
 for(let i=0;i<14;i++){
  const x=u.left+((i*114+20*t)%(u.right-u.left+34))-17,y=(i*83+t*(8+i%5*3))%561-98;
  u.ellipse(x,y,6+i%4,3.7,'#ffc1caee',Math.sin(t+2*i));
  u.ellipse(x-2,y+1,3.5,1.6,'#ed7c8cbb',Math.sin(t+2*i));
 }
 // Counter's front moulding
 u.rect(u.left,451,u.right-u.left,32,0,'#9c4422');
 u.rect(u.left,452,u.right-u.left,6,0,'#ffbd71');
 u.rect(u.left,463,u.right-u.left,12,0,'#6d2b18');
 for(let j=0;j<13;j++)u.ellipse(-87+j*64,462,35+Math.sin(j)*15,1,'#5e220e52');
}
function bar(u,x,y,w,h,fill,border=gold,r=h/2){
 u.rect(x-w/2,y-h/2+4,w,h,r,'#51140d');
 u.rect(x-w/2,y-h/2,w,h,r,fill,border,3);
}
function banner(u){
 u.img('logo',240,71,433);
 bar(u,240,162,445,50,'#66251bea','#ffcf79');
 const desc=['朝市','晚风','灯会'][s.day];
 u.text('第'+(s.day+1)+'天 · '+desc,114,161,23,cream,800,'center',160);
 u.line(202,148,202,177,'#da9466',2);
 u.text((Math.min(s.i+1,orders[s.day].length))+' / '+orders[s.day].length+' 单',265,161,22,white,800,'center',112);
 u.img('token',353,161,43);u.ink(s.coins,410,160,26,'#ffe28b','#64240d',3,1,68);
}
function button(u,txt,cb,y=903){
 const Y=y+(u.down(33,y-53,414,106)?5:0);
 bar(u,240,Y,393,84,'#872013','#ffd891');
 u.rect(48,Y-40,384,69,36,'#cf3623','#ff8043',2);
 u.rect(55,Y-36,370,17,11,'#fc8f4d40');
 u.img('paw',389,Y-2,54,0,.27);
 u.ink(txt,215,Y-6,35,'#fff7ce','#8a2013',5,3,272);
 u.hit(32,y-54,416,108,cb);
}
function pulse(u,guest){
 const t=u.t,age=t-s.arrival;
 const x=240+(age<.37?Math.pow(1-age/.37,3)*121:0);
 const y=343+4*Math.sin(t*2.5)+(t-s.hit<.45&&s.fail>=0?6*Math.sin(42*t):0);
 u.ellipse(240,455,127,17,'#48162661');
 u.img('guest'+guest,x,y,299,0,.022*Math.sin(t*2.81));
 u.ellipse(252,467,52,3,'#8133195a');
 u.ellipse(160,464,40,4,'#7822195b');
 // Callback text is anchored beside the customer, never over an eye.
 const sad=t-s.hit<1.12&&s.fail>=0;
 u.rect(12,257,91,53,23,sad?'#9a3228':'#fff5da',coffee,2.5);
 u.text(sad?'再看看':names[guest],57,281,22,sad?white:coffee,800,'center',79);
 u.poly([[93,288],[119,303],[94,305]],sad?'#9a3228':'#fff5da');
 if(!sad){
  for(let j=0;j<3;j++)u.ray(406+32*(j%2),247+28*j,9+5*Math.sin(j*4+t*3.12),j%2?'#fff5a2':'#fff8db',.21);
 }else u.ink('？',403,277,56,'#ffe188',coffee,5,2);
 if(s.streak>1){
  u.ink(s.streak+' 连赞',409,388,25,'#fff7c1','#9f2b19',6,3,122);
 }
}
function ticket(u,list){
 const y=508;
 u.rect(9,y-48,462,119,17,'#5a211c80');
 u.rect(9,y-54,462,119,17,cream,'#9e3c19',3);
 u.rect(15,y-48,450,106,13,null,'#edb367',2);
 for(const x of [30,450])for(let j=0;j<5;j++)u.circle(x,475+j*18,3,'#b35c32');
 const n=list.length,step=398/n;
 for(let j=0;j<n;j++){
  const x=240+(j-(n-1)/2)*step,done=j<s.index,active=j===s.index;
  if(active)u.rect(x-step*.48,y-41,step*.96,90,19,'#ffdb87','#f49b26',2.3);
  u.img('dish'+list[j],x,497,Math.min(109,step*.89),0,0,done?.41:1);
  if(done){u.circle(x,499,20,teal);u.line(x-9,499,x-2,506,cream,4);u.line(x-2,506,x+10,490,cream,4);}
  u.text(dishes[list[j]],x,540,20,active?red:coffee,800,'center',step-6);
 }
}
function serve(u,id){
 if(s.stage!=='shop')return;
 const [guest,list]=orders[s.day][s.i];s.hit=u.t;
 if(id!==list[s.index]){
  s.fault++;s.fail=id;u.sound('bad');return;
 }
 s.fail=-1;s.index++;
 if(s.index<list.length){u.sound('good');return;}
 const ok=s.fault===0||(s.perks.includes(2)&&s.fault===1);
 if(ok){s.perfect++;s.allPerfect++;s.streak++;}else s.streak=0;
 const base=list.reduce((a,v)=>a+price[v],0);
 const extra=(s.perks.includes(0)?4:0)+(s.perks.includes(1)?4*list.filter(v=>v===0||v===5).length:0);
 const bonus=ok?5+Math.min(5,s.streak-1):0;
 const gain=base+extra+bonus;
 s.earned+=gain;s.coins+=gain;s.bonus+=bonus+extra;s.index=0;s.fault=0;
 s.transaction={time:u.t,ok,gain,guest};s.arrival=u.t;
 if(++s.i===orders[s.day].length){
  u.sound('win');s.days.push(s.earned);s.stage='bill';u.record(s.coins);
 }else u.sound(ok?'kitten':'bell');
}
function choice(u,k,x,y){
 const j=u.t-s.hit,fail=s.fail===k&&j<.45;
 const lift=u.down(x-74,y-62,148,120)?7:0;
 const X=x+(fail?Math.sin(53*j)*6:0),Y=y+lift;
 u.ellipse(X,Y+21,70,24,'#6f281c50');u.ellipse(X,Y+24,61,21,'#4d100732');
 u.img('dish6',X,Y+4,154);
 u.ellipse(X,Y+7,44,12,'#5b2f243f');
 u.img('dish'+k,X,Y-11,122,0,fail?.12:0);
 bar(u,X,Y+39,138,35,fail?red:'#6f2616','#ecaa52',16);
 u.text(dishes[k],X,Y+38,20,cream,800,'center',128);
 u.hit(x-75,y-60,150,122,()=>serve(u,k));
}
function shop(u,feed){
 const [guest,list]=orders[s.day][s.i];
 banner(u);pulse(u,guest);ticket(u,list);
 const recent=s.fail>=0&&u.t-s.hit<.93;
 const prompt=recent?'下一份是'+dishes[list[s.index]]+'，再试试':s.index===0?'从左到右，按订单点下面的寿司':'已完成 '+s.index+' / '+list.length+'   ·   接下来是'+dishes[list[s.index]];
 u.ink(prompt,240,600,23,cream,'#692911',4.4,1.9,442);
 for(let i=0;i<6;i++)choice(u,i,82+(i%3)*158,667+123*(i>2?1:0));
 if(feed)button(u,s.i||s.index?'继续营业':'开门营业',()=>{u.sound('bell');u.enter();});
 else {
  u.rect(15,862,450,86,24,'#64251bde','#faaf61',2);
  u.text('完美单加 5 币，连续完美多加 1 至 5 币',240,889,21,cream,800,'center',427);
  const note=s.perks.length?'店铺升级  ·  '+s.perks.map(n=>perks[n][0]).join('  /  '):'今日完美 '+s.perfect+' 单   ·   打烊后可选店铺升级';
  u.text(note,240,921,20,'#ffdf91',700,'center',412);
 }
 const tr=s.transaction;
 if(tr&&u.t-tr.time<1.27){
  const f=(u.t-tr.time)/1.27;const y=231+45*(1-f);
  u.img('token',376,y,52,0,Math.sin(f*6)*.21);
  u.ink('+'+tr.gain,429,y-3,29,'#ffd85d','#7f270e',5,2,88);
 }
}
function openNext(u,perk,feed){
 if(perk!==null)s.perks.push(perk);
 u.sound('bell');s.stage='shop';s.i=0;s.earned=s.bonus=s.perfect=0;s.day++;s.arrival=u.t;s.transaction=null;
 if(feed)u.enter();
}
function receipt(u,feed){
 const final=s.day===orders.length-1;
 u.img('logo',240,76,427);
 u.img('guest'+[1,5,0][s.day],240,293,291);
 u.rect(25,385,430,430,25,'#571c1b62');
 u.rect(25,376,430,430,25,'#fff5d6',coffee,3);
 for(let j=0;j<22;j++){
  u.circle(43+j*18.8,389,4,'#cd9a5b');
  u.circle(43+j*18.8,792,4,'#cd9a5b');
 }
 u.text(final?'海港店 · 三日总账':'第 '+(s.day+1)+' 天 · 打烊小票',240,433,33,red,900);
 u.line(57,466,423,466,'#d7985d',1.85);
 const lines=final?s.days.map((n,i)=>['第 '+(i+1)+' 天',n+' 币']):[['完美订单',s.perfect+' / '+orders[s.day].length+' 单'],['订单原价',(s.earned-s.bonus)+' 币'],['好评和店铺加成','+'+s.bonus+' 币']];
 lines.forEach(([k,v],i)=>{u.text(k,63,504+45*i,24,coffee,700,'left',218);u.text(v,415,504+45*i,25,teal,900,'right',140);});
 u.line(58,629,422,629,'#d7985d',1.9);
 u.img('token',94,686,70);u.text('合计',173,683,28,coffee,800);
 u.ink((final?s.coins:s.earned)+' 币',324,681,48,'#c72c19','#fff7ce',4,2,197);
 u.text(final?'完美 '+s.allPerfect+' / 15 单     历史最高 '+Math.max(u.best,s.coins)+' 币':'累计 '+s.coins+' 枚喵币  ·  明天再来！',240,748,22,coffee,800,'center',394);
 button(u,final?'再开一家店':'选明日升级',()=>{
  u.sound('tap');
  if(final)Object.assign(s,start());else s.stage='upgrade';
  if(feed)u.enter();
 });
}
function upgrades(u,feed){
 u.img('logo',240,83,421);
 u.img('guest5',240,288,283);
 bar(u,240,423,407,79,teal);
 u.ink('选一项，后面每天生效',240,420,28,cream,'#0d413d',3,2,378);
 for(let i=0;i<3;i++){
  const y=548+142*i,on=s.perks.includes(i);
  bar(u,240,y,431,119,on?'#f5d6a6':cream,on?'#95441c':'#ffc468',24);
  u.img(['token','dish0','paw'][i],91,y,83);
  u.text(perks[i][0]+(on?' · 已选':''),151,y-19,27,on?'#906347':red,900,'left',254);
  u.text(perks[i][1],151,y+20,21,coffee,700,'left',274);
  if(!on)u.hit(24,y-64,432,128,()=>openNext(u,i,feed));
 }
}
export function paint(u,feed){
 bg(u);
 if(s.stage==='shop')shop(u,feed);
 else if(s.stage==='bill')receipt(u,feed);
 else upgrades(u,feed);
}
