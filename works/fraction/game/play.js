import {orders,choices,compare,reduce,cutIndex} from './math.js';
const cream=edition.palette[0],brown=edition.palette[1],chili=edition.palette[2],green=edition.palette[3],deep='#13483d',honey=edition.palette[4];
const start=()=>({i:0,selected:[0,1],flash:-3,changed:-1,solved:false,wrong:false,help:false,first:0,ending:false,free:false,n:8,note:''});
let s=start();
const den=()=>s.free?s.n:orders[s.i][2];
const T=Math.PI*2,cx=240,cy=399;
function banner(u,x,y,w,h,t=cream){
 u.rect(x-w/2,y-h/2+6,w,h,26,'#61260075');
 u.rect(x-w/2,y-h/2,w,h,26,t,'#76311a',3.1);
}
function button(u,x,y,w,txt,f,col=green,fg=cream,size=26){
 const down=u.down(x-w/2,y-51,w,102),a=y+(down?5:0);
 banner(u,x,a,w,84,col);u.rect(x-w/2+6,a-36,w-12,72,21,null,col===cream?'#dcb590':'#ffdc9780',2);
 u.ink(txt,x,a-2,size,fg,col===cream?'#ffecb5':col===green?deep:'#7e2419',3,2,w-22);
 u.hit(x-w/2,y-52,w,104,f);
}
function select(u,i){
 if(s.solved)return;
 const existing=s.selected.indexOf(i);
 if(existing===-1)s.selected.push(i);else s.selected.splice(existing,1);
 s.changed=i;s.flash=u.t;s.note='';u.sound('tap');
}
function plus(u,k){
 if(s.solved)return;
 const i=k>0?Array.from({length:den()},(_,i)=>i).find(j=>!s.selected.includes(j)):s.selected[s.selected.length-1];
 if(i==null){u.sound('bad');return;}
 select(u,i);
}
function pie(u,n,centerY=cy,scale=1){
 const R=225*scale,r=177*scale;
 u.circle(cx,centerY+9,R,'#60221261');
 u.img('slice0',cx,centerY,456*scale);
 const all=Array.from({length:n},(_,i)=>i).sort((a,b)=>Number(s.selected.includes(a))-Number(s.selected.includes(b)));
 for(let i of all){
  const picked=s.selected.includes(i),t=(i+.5)*T/n;
  const age=u.t-s.flash;
  const d=(picked?24:0)+(i===s.changed&&age<.37?Math.sin(Math.PI*age/.37)*8:0);
  const x=cx+Math.sin(t)*d*scale,y=centerY-Math.cos(t)*d*scale;
  u.img('slice'+n,x,y,357*scale,0,t,picked?1:.69);
  if(picked){
   const mx=cx+Math.sin(t)*(r+19*scale),my=centerY-Math.cos(t)*(r+19*scale);
   u.circle(mx,my,13*scale,green,'#fff3d3',2);
   u.line(mx-6*scale,my,mx-1*scale,my+5*scale,'#fffdf8',3);
   u.line(mx-1*scale,my+5*scale,mx+7*scale,my-5*scale,'#fffdf8',3);
  }
 }
 for(let i=0;i<n;i++){
  const t=i*T/n;
  u.line(cx,centerY,cx+Math.sin(t)*(r-6),centerY-Math.cos(t)*(r-6),'#964817ac',2.1*scale);
 }
 if(!s.solved)u.hit(cx-R,centerY-R,2*R,2*R,(x,y)=>{
  const d=Math.hypot(x-cx,y-centerY);
  if(d>R||d<12)return;
  select(u,cutIndex(x-cx,y-centerY,n));
 });
}
function frac(u,x,y,a,b){
 u.line(x-25,y,x+25,y,brown,2.7);u.text(a,x,y-23,28,chili,900);u.text(b,x,y+20,28,brown,900);
}
function header(u){
 const [a,b,n]=orders[s.i],free=s.free;
 banner(u,240,79,460,150);
 u.text(free?'自由切分':'披萨分数课',32,46,34,chili,900,'left',264);
 u.text(free?'同一张饼，切法不同':'订单 '+(s.i+1)+' / '+orders.length,446,45,21,green,800,'right',177);
 for(let j=0;j<27;j++)u.line(28+j*16,76,36+j*16,76,'#ce926f',1.6);
 if(free)u.text('试着选出不同分母下的二分之一',240,115,24,brown,800,'center',425);
 else u.text('一张切 '+n+' 片，请给我 '+a+'/'+b+' 张',240,115,26,brown,800,'center',421);
}
function submit(u){
 const [a,b,n]=orders[s.i],v=s.selected.length;
 const result=compare(v,a,b,n);
 if(result===0){
  if(!s.wrong&&!s.help)s.first++;
  s.solved=true;s.note=v+'/'+n+' 和 '+a+'/'+b+' 一样多';
  if(n===b)s.note='分母看总份数，分子看选了几片';
  u.record(s.i+1);u.sound('good');
 }else{
  s.wrong=true;s.note=result>0?'多了一些，试着放回几片':'还不够，再选几片试试';u.sound('bad');
 }
}
function advance(u){
 if(s.i===orders.length-1){s.ending=true;u.sound('win');return;}
 const i=s.i+1,first=s.first;s={...start(),i,first,selected:[]};u.sound('tap');
}
function controls(u,feed){
 const n=den(),v=s.selected.length,[a,b]=orders[s.i],free=s.free;
 const note=free?'选出的 '+v+'/'+n+' 张，约分后是 '+reduce(v,n).join('/')+' 张':s.note||'点披萨选片，或用下方加减号';
 banner(u,240,657,456,58,s.solved?green:cream);
 u.text(note,240,654,22,s.solved?cream:brown,800,'center',431);
 if(s.solved&&!free){
  banner(u,240,757,454,106);
  u.text('本单完成',117,753,25,green,900);
  frac(u,252,756,v,n);u.text('=',310,753,32,brown,800);frac(u,371,756,a,b);
 }else{
  for(let k of [-1,1])button(u,240+k*166,754,137,k>0?'+ 1':'− 1',()=>plus(u,k),cream,brown,28);
  banner(u,240,754,164,94);
  u.text('选了',201,753,22,brown,800);
  frac(u,269,754,v,n);
 }
 if(feed){
  button(u,240,894,442,'去餐厅接单',()=>{u.sound('tap');u.enter();},chili,cream,31);
 }else if(s.free){
  button(u,110,891,201,'换切法',()=>{s.n=choices[(choices.indexOf(s.n)+1)%choices.length];s.selected=[];u.sound('tap');},cream,brown);
  button(u,351,891,239,'回订单',()=>{s.free=false;s.selected=s.before;s.note='';u.sound('tap');});
 }else if(s.solved)button(u,240,890,427,s.i===orders.length-1?'结束营业':'下一单',()=>advance(u),green,cream,30);
 else{
  button(u,74,891,136,'提示',()=>{
   s.help=true;s.note='用 '+n+' 除以 '+b+' 再乘 '+a+'，需要选 '+(n*a/b)+' 片';u.sound('tap');
  },cream,brown);
  button(u,222,891,139,'自由切',()=>{s.before=s.selected;s.free=true;s.n=n;s.selected=[];u.sound('tap');},cream,brown,25);
  button(u,389,891,163,'送餐',()=>submit(u),green,cream,28);
 }
}
function result(u,feed){
 banner(u,240,93,455,151);
 u.text('分数小厨师',240,66,37,chili,900);
 u.text('完成了全部 '+orders.length+' 笔订单',240,127,23,brown,800);
 pie(u,den(),389,.87);
 banner(u,240,711,446,224);
 u.text('一次送对 '+s.first+' / '+orders.length+' 单',240,656,30,green,900);
 u.text('同样大的披萨，切得越多，',240,716,25,brown,700);
 u.text('每片就越小。两片四分之一',240,751,25,brown,700);
 u.text('和一片二分之一一样多。',240,783,25,brown,700);
 button(u,240,895,425,'再开一轮',()=>{s=start();u.sound('tap');if(feed)u.enter();},green,cream,31);
}
export function paint(u,feed){
 u.bg();
 if(s.ending)result(u,feed);else{header(u);pie(u,den());controls(u,feed);}
}
