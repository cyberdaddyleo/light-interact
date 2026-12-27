import {data as d} from './content.js';
import {S} from './score.js';
export const [paper,ink,accent,cta,onCta,card,label,shadow]=d.colors;
export const k=d.kind,comic=k==='friends'||k==='crew',cinema=k==='film',ticket=k==='travel',leaf=k==='animal',sweet=k==='dessert'||k==='duo',island=k==='island';
const date=k==='date',magic=k==='power';
export const radius=comic?8:cinema||magic?4:ticket||date?11:sweet||island?37:leaf?26:16;
export function drawImage(u,frame,x,y,w,h,drift=false){
 const f=Number(frame);
 const focus=cinema?[.205,.33,.13,.31]:leaf?[.316,.34,.356,.44]:k==='crew'?[.23,.189,.27,.229]:k==='friends'?[.316,.243,.426,.428]:ticket?[.315,.273,.467,.418]:k==='time'?[.63,.27,.174,.54]:[.43,.42,.47,.43];
 const zoom=drift?1.044+.022*Math.sin(.56*u.t):1.026;
 u.photo('atlas',x,y,w,h,.5,focus[f]*(drift&&u.top< -164?.64:1),f,2,2,zoom);
}
export function backdrop(u){
 u.fill(paper);
 if(ticket||magic||cinema||leaf||date){
  for(let s of [-1,1]){
   const X=240+s*258;
   u.line(X,u.top,X,u.bottom,accent+'51',1.3);
   if(leaf||magic)u.line(X+s*7,u.top,X+s*7,u.bottom,accent+'31',1);
   if(cinema){
    for(let y=0;y<u.bottom;y+=52)u.rect(X+(s<0?-26:4),y,22,31,3,'#38434c');
   }else for(let y=0;y<u.bottom;y+=128)u.ray(X,y,7.8,accent);
  }
 }else if(sweet||island||comic){
  for(let s of [-1,1])for(let n=0;n<32;n++){
   const x=240+s*(275+n%2*39),y=166+n*35;
   if(sweet){u.circle(x,y,5.3,accent+'24');u.circle(x+15*s,y+7,3.7,'#ffffff');}
   else if(comic)for(let j=0;j<6;j++)u.circle(x+(n%2?-27:12)+s*5*j,y+6*j,2.5,accent+'45');
   else if(n%3===0)u.poly([[x-18,y],[x-6,y+4],[x+5,y],[x+17,y+4]],null,'#65b9ad66',2.2);
  }
 }
}
export function heart(u,x,y,r,fill){
 u.circle(x-r*.43,y-r*.2,r*.557,fill);
 u.circle(x+r*.43,y-r*.2,r*.557,fill);
 u.poly([[x-.926*r,y+.05*r],[x,y+.99*r],[x+.926*r,y+.05*r],[x,y-.35*r]],fill);
}
function filmStrip(u,y){
 u.rect(u.left,y,u.right-u.left,27,0,paper);
 for(let x=-117;x<u.right;x+=32)u.rect(x,y+6,19.5,13.5,2.4,'#859095');
}
function trim(u,y){
 const w=u.right-u.left;
 if(cinema)filmStrip(u,y-19);
 else if(island){
  for(let i=0;i<2;i++){
   const pts=[[u.left,y+36],[u.left,y]];
   for(let x=u.left;x<=u.right+6;x+=6){
    const t=x*.041+u.t*.8+i*1.53;
    pts.push([x,y-16+i*10+Math.sin(t)*7+Math.sin(x*.027-u.t*.45)*4]);
   }
   pts.push([u.right,y+36]);u.poly(pts,i?paper:'#b4efe5');
  }
 }else if(k==='dessert'||k==='duo'){
  u.rect(u.left,y,w,21,0,paper);
  for(let x=-151;x<u.right+45;x+=41){
   u.circle(x,y-1,21.3,accent);u.circle(x,y+5,21.1,paper);u.circle(x,y-7.5,3.5,accent+'a0');
  }
 }else if(k==='crew'){
  for(let n=0;n<26;n++){
   const x=-178+n*37;u.rect(x,y-17,37,14,0,n%2?'#fef1c5':'#d5462f');
  }
  u.line(u.left,y-20,u.right,y-20,label,4);u.line(u.left,y-2,u.right,y-2,label,4);
 }else if(k==='friends'){
  u.poly([[u.left,y+20],[u.left,y+5],[u.right,y-32],[u.right,y+24]],paper,label,0.01);
  u.line(u.left,y+5,u.right,y-32,label,6);
 }else if(ticket){
  for(let x=-50;x<u.right+24;x+=27)u.circle(x,y,10,paper);
  u.rect(u.left,y,w,19,0,paper);
 }else if(leaf||magic){
  u.line(u.left,y-8,u.right,y-8,accent,2.3);
  for(let x of [26,453])u.ray(x,y-7,11,accent);
 }else{
  u.rect(u.left,y-4,w,4,0,accent);
 }
}
export function cover(u,frame,end,animated=true){
 backdrop(u);const w=u.right-u.left;
 const portrait=cinema||leaf||date||comic||k==='duo';
 if(portrait&&animated&&u.top< -164){
  // 推荐流顶部有栏目名，脸部的中心留在栏目以下。
  const y=u.top+94;
  drawImage(u,frame,u.left,y,w,end-y,true);
  u.rect(u.left,u.top,w,95,0,'#18212a');
  for(let n=0;n<21;n++)u.rect(u.left,y+n*4,w,4.25,0,'rgba(24,33,42,'+(.994-.049*n)+')');
 }else drawImage(u,frame,u.left,u.top,w,end-u.top,animated);
 if(leaf||island||date||magic||sweet){
  for(let i=0;i<17;i++){
   const x=u.left+(84.7*i+u.t*4.22)%w;
   const y=end-23-((i*117.3+u.t*9.67)%(end-20-u.top));
   u.ray(x,y,(i%4===0?7:3.5)*(1+.36*Math.sin(i+u.t*3)),'#fff9cacc');
  }
 }
 trim(u,end);
 const age=u.t-S.since;
 if(animated&&age>=0&&age<.245){
  u.rect(u.left,u.top,w,end-u.top-15,0,paper+['6E','4D','3A','20','0A'][Math.min(4,Math.floor(age*20))]);
 }
}
export function stripe(u,y,txt){
 const mid=240;
 if(ticket||cinema||k==='color'){
  for(let n=0;n<7;n++){
   u.line(12+n*14,y,19+n*14,y,accent,1.4);
   u.line(461-n*14,y,468-n*14,y,accent,1.4);
  }
 }else for(let s of [-1,1]){
  u.line(mid+s*140,y,mid+s*215,y,accent+'9b',1.7);
  if(sweet||date)heart(u,mid+s*127,y,7,accent);else u.ray(mid+s*127,y,7,accent);
 }
 u.text(txt,mid,y,19,accent,800,'center',233);
}
export function pill(u,x,y,w,h,txt,fn,main=false,max=26){
 const D=u.down(x,y,w,h)?4:0,Y=y+6+D,H=h-16,r=radius;
 const bg=main?cta:card,fg=main?onCta:label;
 u.rect(x+1,y+11,w-2,H,r,shadow);
 u.rect(x+1,Y,w-2,H,r,bg,comic?label:main?cta:accent+'83',comic?3.5:1.8);
 if(sweet||leaf||magic||date)u.rect(x+8,Y+7,w-16,H-14,r-3,null,main?onCta+'66':accent+'44',1.2);
 u.ink(txt,x+w/2,Y+H*.49,max,fg,null,0,0,w-28,800);
 u.hit(x,y,w,h,fn);
}
export function ribbon(u,txt,fn,y=839){pill(u,7,y,466,106,txt,fn,true,27);}
export function bigTitle(u,str,y,sz=43){
 if(comic)u.ink(str,240,y,sz,label,'#ffffec',7,3,454,900,'center',shadow);
 else u.ink(str,240,y,sz,ink,null,0,0,456,900);
}
export function progress(u,i,n,y=319){
 const ww=384/n;
 for(let j=0;j<n;j++){
  const x=48+ww*j+ww/2;
  if(ticket){
   u.rect(x-ww*.38,y-4.5,ww*.76,9,0,j<=i?accent:shadow);
  }else if(island){
   if(j<n-1)u.line(x,y,x+ww,y,'#8cc3af',2.7);
   if(i===j){
    u.poly([[x-14,y-5],[x+14,y-5],[x+7,y+3],[x-9,y+3]],accent);
    u.poly([[x-2,y-24],[x-2,y-8],[x-13,y-8]],'#ff813e');
    u.poly([[x+1,y-20],[x+1,y-8],[x+12,y-8]],accent);
   }else u.circle(x,y,5.4,j<i?accent:'#a3c9bc');
  }else if(sweet||date){
   heart(u,x,y,j===i?11:7,j<=i?accent:shadow);
  }else if(magic||leaf)u.ray(x,y,j===i?12:7,j<=i?accent:card,0,4,.48);
  else{
   u.rect(x-ww*.405,y-5,ww*.81,10,comic?1:4,j<=i?accent:ink+'2B');
  }
 }
}
export function choice(u,n,j,fn,color=false){
 const x=8,y=477+j*114,w=464,h=106;
 const isDown=u.down(x,y,w,h),Y=y+(isDown?4:0);
 const r=radius,F=card,A=accent;
 u.rect(x+1,y+9,w-2,94,r,shadow);
 u.rect(x,Y+3,w,94,r,F,comic?label:accent+(leaf?'74':'55'),comic?3.7:2);
 const X=58,E=Y+50;
 if(comic){
  u.ray(X,E,31,k==='friends'?'#ffde40':'#ffd359',.31,10,.786);
  u.ink('ABC'[j],X,E,26,label,null);
 }else if(ticket){
  u.line(100,Y+11,100,Y+88,'#c4a07b',1.5);
  for(let k of [Y+3,Y+97])u.circle(100,k,7,paper);
  u.text('座席',X,E-17,16,accent,600);
  u.ink('ABC'[j],X,E+11,27,ink,null);
 }else if(cinema){
  u.line(85,Y+20,85,Y+80,'#395963',2);
  u.text('0'+(j+1),47,E,26,accent,900);
 }else if(color){
  u.text('ABC'[j],46,E,25,ink,700);
 }else{
  u.circle(X,E,27,cta);if(leaf||sweet||island)u.circle(X,E,22,null,onCta+'89',1.3);
  u.text('ABC'[j],X,E,25,onCta,900);
 }
 if(!color){
  const sx=ticket?121:cinema?103:108;
  u.text(n,sx,E,26,label,700,'left',435-sx);
  if(island||date||sweet)u.ray(440,E,7,A);
 }else{
  n.split(',').forEach((v,i)=>u.rect(86+i*122,Y+14,122,72,0,'#'+v));
 }
 u.hit(x,y,w,h,fn);
}
