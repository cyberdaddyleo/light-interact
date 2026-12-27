import {tabs,layers,pieces,colours,advice,wardrobe,conditions,outfitName,id} from './rack.js';
const cord=edition.palette[0],red=edition.palette[1],wine=edition.palette[2],gold=edition.palette[3],sand=edition.palette[4],white='#fff9ea',mid='#835843';
let look=[0,0,0,0],tab=1,mode='edit',at=-9,preset=0,weather=0,photoAt=-20,previous='edit';
const saved=[null,null,null];
function deco(u,x,y,r,col=gold){
 u.ray(x,y,r,col,0,4,.266);u.circle(x,y,r*.22,white);
}
function image(u,a,x,y,h,bounce=0){
 const H=h*(.991+bounce),w=.597087*H;
 u.ellipse(x,y-4,w*.283,h*.026,'#421a1316');
 u.ellipse(x,y-4,w*.191,h*.013,'#722b171e');
 for(const i of [2,1,0,3])u.img(layers[i]+a[i],x,y-H*.472,w,H);
}
function set(u,a){
 look=a.slice();at=u.t;u.sound('snap');
}
function backdrop(u,y=547){
 const h=Math.max((u.right-u.left)*1.7769,(y-u.top)/.632,(u.bottom-y)/.368);
 u.fill(sand);
 u.img('bg',240,y-h*.132,h*.56337,h);
}
function note(u,y,txt){
 const w=Math.min(370,txt.length*20+71);
 u.rect(240-w/2,y-19,w,38,19,'#fff9ebed');
 u.text(txt,240,y-2,19,cord,700,'center',w-30);
}
function mast(u,t,s){
 u.ink(t,240,32,37,wine,white,5,1,412,900);
 u.ink(s,240,79,16,mid,white,3,0,293,700);
 for(let d of [-1,1]){
  u.line(240+141*d,81,240+162*d,81,gold,2);
  deco(u,240+173*d,81,7,cord);
 }
}
function btn(u,x,y,w,txt,f,hot=false,size=24){
 const v=u.down(x,y,w,100)?4:0;
 u.rect(x,y+9+v,w,80,26,hot?red:white,hot?cord:gold,1.85);
 u.rect(x+5,y+14+v,w-10,70,21,null,hot?'#ffd2a484':'#ddbb87',1);
 u.text(txt,x+w/2,y+46+v,size,hot?white:wine,800,'center',w-24);
 u.hit(x,y,w,100,f);
}
function board(u,y,height){
 u.rect(-6,y,492,height,29,'#fffaed',gold,2);
 u.rect(0,y+6,480,height-12,24,null,'#e6cda8',1.5);
}
function stageLight(u,a,y,h){
 const age=u.t-at,boost=age>=0&&age<.28?.042*Math.sin(age/.28*Math.PI):0;
 image(u,a,240,y,h,boost);
 for(let j=0;j<8;j++){
  const w=.5+.5*Math.cos(2.32*u.t+j*3.81);
  const yy=y-238+Math.sin(j*3.91+1.2)*142+5*w;
  const x=240+(j%2?1:-1)*(135+37*Math.cos(6.21+j*2.7));
  u.ray(x,yy,w*8.37+2,'#fff9d7',.34*Math.cos(4*u.t+j));
 }
}
function shelf(u,feed){
 backdrop(u,540);mast(u,'口袋试衣间','M I M O S A   /   A T E L I E R');
 stageLight(u,look,542,474);
 // 全套切换，保留手动更换单件的入口。
 for(const d of [-1,1]){
  const x=240+d*184,y=342;
  u.circle(x,y,30,u.down(x-44,y-49,88,98)?sand:white,gold,1.8);
  u.line(x+6*d,y,x-4*d,y-10,cord,4);u.line(x+6*d,y,x-4*d,y+10,cord,4);
  u.hit(x-44,y-49,88,98,()=>{preset=(preset+d+5)%5;set(u,wardrobe[preset][1][weather].split('').map(Number));});
 }
 note(u,569,outfitName(look)+'   /   '+id(look));board(u,602,221);
 for(let j=0;j<4;j++){
  const x=67+j*115;const on=j===tab;
  if(on)u.rect(x-50,619,100,53,26,cord);
  u.text(tabs[j],x,644,24,on?white:wine,on?900:700);
  u.hit(x-57,603,114,89,()=>{tab=j;u.sound('tap');});
 }
 for(let i=0;i<5;i++){
  const x=56+92*i,y=747,selected=look[tab]===i;
  u.rect(x-41,696,82,108,19,selected?'#ffebcc':'#f9efdd',selected?red:'#ecd9b9',selected?3.1:1.3);
  u.photo(layers[tab]+i,x-35,700,70,70,tab===3&&i!==3?.74:.5,[.08,.568,.921,.699][tab],0,1,1,[1.064,1.36,1.214,2.724][tab]);
  if(selected){u.circle(x+29,707,11,red);u.line(x+24,707,x+28,711,white,2.6);u.line(x+28,711,x+34,703,white,2.6);}
  u.text(pieces[tab][i],x,782,18,selected?cord:wine,800,'center',74);
  u.hit(x-46,694,92,118,()=>{const b=look.slice();b[tab]=i;set(u,b);});
 }
 if(feed)btn(u,5,844,470,'打开衣橱   /   制作穿搭卡',()=>{mode='edit';u.sound('good');u.enter();},true,27);
 else{
  btn(u,5,844,132,'灵感',()=>{mode='pick';u.sound('tap');});
  btn(u,146,844,132,'衣橱 '+saved.filter(Boolean).length,()=>{previous='edit';mode='save';u.sound('tap');});
  btn(u,287,844,188,'拍穿搭卡',()=>{mode='print';photoAt=u.t;u.sound('camera');},true);
 }
}
function pick(u){
 backdrop(u,521);mast(u,'搭配灵感','选场合和天气，试试搭配建议');
 const [place,sets,hints]=wardrobe[preset],a=sets[weather].split('').map(Number);
 stageLight(u,a,510,429);
 note(u,546,place+'   /   '+conditions[weather]);board(u,580,245);
 for(let j=0;j<5;j++){
  const x=56+92*j,y=627;
  if(j===preset)u.rect(x-43,y-30,86,60,17,cord);
  u.text(wardrobe[j][0].slice(-2),x,y-1,23,j===preset?white:wine,800);
  u.hit(x-46,y-45,92,90,()=>{preset=j;at=u.t;u.sound('snap');});
 }
 for(let j=0;j<3;j++){
  const x=90+150*j,y=715;
  u.rect(x-67,y-29,134,58,19,j===weather?sand:white,gold,1.5);
  u.text(conditions[j],x,y-1,22,cord,700);
  u.hit(x-73,y-43,146,87,()=>{weather=j;at=u.t;u.sound('snap');});
 }
 u.text(hints[weather],240,783,20,mid,600,'center',432);
 btn(u,5,844,160,'取消',()=>{mode='edit';u.sound('tap');});
 btn(u,176,844,299,'试穿这套',()=>{set(u,a);mode='edit';},true);
}
function closet(u){
 backdrop(u);board(u,5,817);
 u.text('我的小衣橱',240,65,39,wine,900);u.text('本次打开期间保留，可存三套',240,123,21,mid,600);
 for(let k=0;k<3;k++){
  const a=saved[k],y=251+182*k;
  u.rect(21,y-82,438,164,24,'#fcf0db','#ebd6b1',1.6);
  if(a){
   image(u,a,77,y+66,142);
   u.text(outfitName(a),144,y-39,24,wine,800,'left',145);
   u.text('NO. '+id(a),144,y+3,18,mid,700,'left',152);
   u.text('点此换上',144,y+43,20,red,700,'left',144);
   u.hit(25,y-82,269,164,()=>{set(u,a);mode='edit';});
  }else{
   u.circle(78,y,34,white,gold,1.3);u.text('0'+(k+1),78,y-1,25,cord,800);
   u.text('空衣架',147,y,25,mid,700,'left');
  }
  const eq=a&&id(a)===id(look);
  btn(u,302,y-50,144,eq?'已存':a?'替换':'存这里',()=>{if(!eq){saved[k]=look.slice();u.sound('good');}else u.sound('tap');},!eq,21);
 }
 u.text('当前搭配   /   '+outfitName(look)+'    '+id(look),240,760,23,wine,700);
 btn(u,5,844,470,'返回'+(previous==='edit'?'试衣间':'穿搭卡'),()=>{mode=previous;u.sound('tap');},true);
}
function card(u,pure){
 const tall=pure?97:0;
 backdrop(u,514+tall);mast(u,outfitName(look),'M I M O S A    /    N O .  '+id(look));
 image(u,look,240,509+tall,452+tall);
 const y=550+tall;
 board(u,y,pure?283:270);
 for(let j=0;j<4;j++){
  const x=74+111*j;
  u.circle(x,y+53,24,colours[j][look[j]],white,4);u.circle(x,y+53,26,null,gold,1.5);
  u.text(pieces[j][look[j]],x,y+103,20,wine,700,'center',100);
 }
 u.line(30,y+142,450,y+142,'#ecd0a4',1.8);
 u.text('搭配手记',240,y+171,19,red,800);
 u.wrap(advice[look[1]],240,y+207,20,mid,404,30,600);
 if(!pure){
  btn(u,5,844,210,'继续换装',()=>{mode='edit';u.sound('tap');});
  btn(u,226,844,249,'收进小衣橱',()=>{previous='print';mode='save';u.sound('tap');},true);
  const age=u.t-photoAt;if(age>=0&&age<.29)u.fill('rgba(255,255,245,'+(.88-.88*age/.29)+')');
 }
}
export function canExport(){return mode==='print';}
export function drawCard(u){card(u,true);}
export function paint(u,feed){
 if(feed||mode==='edit')shelf(u,feed);
 else if(mode==='save')closet(u);
 else if(mode==='pick')pick(u);
 else card(u,false);
}
