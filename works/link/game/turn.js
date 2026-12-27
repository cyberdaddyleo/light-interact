// 每 7.5 度一个真实三维视角。48 帧按每张 8 帧排成 6 张图集。
// 逻辑坐标中水平拖过 420 个单位恰好转一圈。箭头每次转 30 度。
const honey='#f8c966',paper='#fff4d1',jade='#176047',ink='#67291a';
let angle=0,orig=0,anchor=0,moved=false,auto=false,photo=false,index=0,from='';
const mod=a=>(a%48+48)%48;
export function initTurn(page){
 from=page;angle=0;auto=false;photo=false;index=0;
}
export function turnOrigin(){return from;}
function rail(u,k,title,on,bright=false){
 const x=8+k*158,y=829,offset=u.down(x,y,148,109)?4:0;
 u.rect(x,y+9,148,96,25,'#692812');
 u.rect(x,y+4+offset,148,95,25,bright?jade:'#a8461d',honey,3);
 u.rect(x+6,y+10+offset,136,82,20,null,'#fff7d891',1.3);
 u.ink(title,x+74,y+49+offset,27,paper,bright?'#064130':ink,3.4,1,126);
 u.hit(x-2,y-1,152,109,on);
}
function portrait(u,v,pure){
 const frame=Math.floor(v/8),slot=v%8,id='wheel'+frame;
 const y=pure?218:174;
 u.rect(17,y-6,446,446,9,'#be772d','#ffdf93',1.5);
 if(u.has(id))u.img(id,240,y+217,434,434,0,1,slot,4,2);
 else{
  u.rect(23,y,434,434,3,'#ffe6bb');
  u.img(u.has('pal0')?'pal0':'cat0',240,y+192,288);
  u.text('摆件准备中…',240,y+368,21,ink,700);
 }
}
function card(u,v){
 u.bg('bg');
 u.rect(1,73,478,811,31,'#793427','#ffdb87',4);
 u.rect(8,80,464,797,27,'#ffedbf','#a96135',2);
 u.ink('芒果的花房',240,153,44,ink,'#fffbe9',5,2,310);
 u.img('sprig',65,155,75);u.img('sprig',415,155,75,0,.16);
 portrait(u,v,true);
 u.text('花房留影     /     角度 '+(v*7.5)+'°',240,705,22,'#a05428',700);
 u.text('“开门啦，今天的阳光也分你一半。”',240,765,23,ink,700,'center',412);
 u.img('paw',240,826,57,0,-.15);
}
export function printTurn(u){card(u,index);}
export function turn(u,feed,earned,back){
 u.bg('bg');
 if(photo){
  card(u,index);
  if(!feed){u.text('轻触返回',240,923,20,paper,800);u.hit(0,0,480,960,()=>{photo=false;u.sound('tap');});return;}
  photo=false;
 }
 if(auto)angle=mod(angle+u.dt*7.6);
 const wanted=mod(Math.round(angle));
 const ready=u.has('wheel'+Math.floor(wanted/8));
 // 让相邻视角提前解码。首屏棋盘不加载摆件。
 for(let j=0;j<6;j++)u.has('wheel'+j);
 if(ready)index=wanted;
 u.rect(2,46,476,753,29,'#7c301b','#ffe7a6',3.6);
 u.rect(8,53,464,739,26,'#ffedc7','#b96222',2);
 u.img('lacquer',240,63,293,86);u.ink('花房摆件',240,58,34,'#fff2cd','#733319',5,2);
 u.text('芒果   ·   左右滑动可旋转',240,133,23,ink,800);
 portrait(u,index,false);
 const c='#a0602a',Y=671;
 for(let j=-8;j<=8;j++){
   const l=j%4?6:11;
   u.line(240+j*13,Y-37,240+j*13,Y-37+l,c,j%4?1.2:2.2);
 }
 u.ray(240,Y-34,8,'#c22e1e');
 u.text(index*7.5+'°',240,Y,27,ink,900);
 function advance(d){
  auto=false;angle=mod(index+d*4);u.sound('tap');
 }
 for(const d of [-1,1]){
  const x=240+162*d;
  u.circle(x,Y,32,'#fffae6','#e6b568',2);
  u.line(x+d*5,Y,x-6*d,Y-12,ink,4);u.line(x+d*5,Y,x-6*d,Y+12,ink,4);
  u.hit(x-51,614,102,97,()=>advance(d));
 }
 u.rect(75,714,330,55,28,'#d89f582d');
 u.text(earned?'选好角度，留一张纪念照':'通过第一关，可为摆件留影',240,741,21,'#8c431e',700);
 if(feed){
  u.img('jade',240,889,371,108);u.ink('继续观赏',209,881,38,paper,'#0d4d2f',4,2,214);
  u.hit(51,828,378,123,()=>{u.sound('tap');u.enter();});
 }else{
  rail(u,0,from==='book'?'回猫册':'回结算',()=>{auto=false;back();u.sound('tap');});
  rail(u,1,auto?'暂停':'自动转',()=>{auto=!auto;u.sound('tap');},true);
  rail(u,2,earned?'留影':'回正',()=>{
   auto=false;
   if(earned){photo=true;u.sound('flowers');}else{angle=0;u.sound('tap');}
  });
 }
 u.drag(21,168,438,442,(x,y,type)=>{
   if(type==='pointerdown'){orig=angle;anchor=x;moved=false;auto=false;return;}
   const dist=x-anchor;
   if(Math.abs(dist)>5)moved=true;
   if(moved){angle=mod(orig+dist*(48/420));}
   if(type==='pointerup'){
    if(!moved){angle=0;u.sound('kitten');}
    else{angle=mod(Math.round(angle));u.sound('tap');}
   }
 });
}
