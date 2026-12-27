import {pantry,grams,label} from './pantry.js';
const cocoa=edition.palette[0],russet=edition.palette[1],cream=edition.palette[2],wheat=edition.palette[3],rose=edition.palette[4],dark='#2e1811',pale='#fbf1db';
let slot=0,screen='list',oz=false,ready=false,remember=0;
const levels=pantry.map(row=>({amount:row[2],done:[]}));
function photo(u,y,h,wide=true,f=.48){
 const x=wide?u.left:0,w=wide?u.right-u.left:480;
 u.photo('pastries',x,y,w,h,.5,f,slot,2,3,1.031);
}
function backdrop(u){
 u.fill(cream);
 // Gingham tea towel
 for(let x=-672;x<u.right+16;x+=32)u.rect(x,u.top,16,u.bottom-u.top,0,'#b6603433');
 for(let y=Math.floor(u.top/32)*32;y<u.bottom+32;y+=32)u.rect(u.left,y,u.right-u.left,16,0,'#b6603440');
}
function rim(u,y,h,w=474){
 u.rect(240-w/2,y+4,w,h,34,'#8e542f34');
 u.rect(240-w/2,y,w,h,34,cream,'#e6c399',1.8);
}
function button(u,x,y,w,h,txt,cb,style=russet,size=26){
 const v=u.down(x,y,w,h)?4:0;
 u.rect(x,y+7+v,w,h-14,22,style);
 u.text(txt,x+w/2,y+h/2+v-2,size,style===wheat?cocoa:cream,800,'center',w-15);
 u.hit(x,y,w,h,cb);
}
function landing(u,arr,s){
 const [title,en,base,unit,ing]=arr;
 photo(u,u.top,370-u.top,true,.47);
 u.rect(11,10,215,60,28,cream);
 u.text('烘焙换算器',118,37,28,cocoa,900);
 u.rect(343,10,126,60,28,cocoa);
 u.text('0'+(slot+1)+'   /   06',406,38,22,cream,800);
 rim(u,327,501);
 for(let i=0;i<2;i++){
  const x=56+i*368,y=409;
  u.circle(x,y,36,u.down(x-46,y-49,92,98)?rose:wheat);
  const d=i*2-1;
  u.line(x+6*d,y,x-5*d,y-12,cocoa,4);u.line(x+6*d,y,x-5*d,y+12,cocoa,4);
  u.hit(x-46,y-49,92,98,()=>{slot=(slot+(i?1:5))%6;u.sound('tap');});
 }
 u.text(title,240,393,36,cocoa,900,'center',263);
 u.text(en,240,439,18,russet,700,'center',263);
 u.line(34,479,444,479,'#dab48f',1.3);
 u.text('原配方 '+base+' '+unit+'     /     想做多少？',240,518,21,'#87614b',600);
 for(let i=0;i<2;i++){
  const x=83+314*i,y=597;
  u.rect(x-48,y-43,96,86,28,wheat);
  u.line(x-13,y,x+13,y,russet,4.7);
  if(i)u.line(x,y-13,x,y+13,russet,4.7);
  u.hit(x-57,y-49,114,99,()=>change(u,i?1:-1));
 }
 u.text(s.amount+' '+unit,240,592,52,cocoa,900,'center',183);
 for(let i=0;i<3;i++){
  const x=90+150*i,[it,qty]=ing[i];
  u.rect(x-70,680,140,109,20,pale);
  u.text(it,x,710,21,cocoa,700,'center',125);
  u.text(label(grams(qty,base,s.amount)),x,753,24,russet,900,'center',127);
 }
 button(u,4,841,472,110,'查看全部 '+ing.length+' 种原料',()=>{screen='list';u.sound('good');u.enter();},russet,29);
}
function change(u,d){
 const s=levels[slot],v=Math.max(1,Math.min(96,s.amount+d));
 if(v===s.amount){u.sound('bad');return;}
 s.amount=v;s.done=[];u.sound('tap');
}
function bar(u,arr,s){
 photo(u,u.top,142-u.top,true,.47);
 u.rect(u.left,0,u.right-u.left,154,0,'#2b0f057a');
 u.ink(arr[0],15,36,32,cream,cocoa,4,1,280,900,'left');
 u.ink('样例配方  ·  原量 '+arr[2]+' '+arr[3],16,85,20,cream,cocoa,4,1,284,700,'left');
 button(u,314,7,155,98,'换甜点',()=>{screen='shelf';u.sound('tap');},wheat,24);
 rim(u,121,702);
 const y=175;
 for(let j=0;j<2;j++){
  const x=64+352*j;
  u.circle(x,y,32,wheat);u.line(x-10,y,x+10,y,cocoa,3.9);
  if(j)u.line(x,y-10,x,y+10,cocoa,3.9);
  u.hit(x-46,y-45,92,90,()=>change(u,j?1:-1));
 }
 u.text('做 '+s.amount+' '+arr[3],240,171,32,cocoa,900,'center',214);
 u.text('轻点原料打勾  ·  修改份量会清空勾选',240,237,19,'#785139',600,'center',412);
}
function list(u,row,s){
 bar(u,row,s);
 const ing=row[4],n=ing.length,dy=Math.min(91,529/n);
 let y0=531-(n-1)/2*dy;
 for(let i=0;i<n;i++){
  const [item,g]=ing[i],done=s.done.includes(i),y=y0+dy*i;
  u.rect(25,y-19,38,38,13,done?russet:pale,done?russet:'#d2ac79',1.9);
  if(done){u.line(34,y,41,y+7,cream,3.7);u.line(41,y+7,55,y-8,cream,3.7);}
  u.text(item,85,y,25,done?'#976c4c':cocoa,done?500:700,'left',188);
  if(done)u.line(79,y+2,93+25*item.length,y+2,russet,2.1);
  u.text(label(grams(g,row[2],s.amount),oz),441,y,26,done?'#a5816d':russet,900,'right',190);
  if(i<n-1)u.line(28,y+dy/2,444,y+dy/2,'#e6cfae',1.6);
  u.hit(19,y-dy/2,445,dy,()=>{
   if(done)s.done=s.done.filter(j=>j!==i);else s.done.push(i);
   u.sound(s.done.length===n?'win':done?'tap':'good');
  });
 }
 button(u,5,840,142,108,oz?'换成克':'换盎司',()=>{oz=!oz;u.sound('tap');},wheat,24);
 const txt=s.done.length===n?'全部备齐 · 看配方':'配料卡   '+s.done.length+' / '+n;
 button(u,158,840,315,108,txt,()=>{screen='print';u.sound('tap');});
}
function shelf(u){
 rim(u,11,809);
 u.text('今天烤点什么？',27,77,34,cocoa,900,'left');
 u.text('06 款',445,78,23,russet,800,'right');
 for(let i=0;i<6;i++){
  const col=i%2,r=Math.floor(i/2),x=25+221*col,y=130+222*r;
  u.photo('pastries',x,y,206,141,.5,.5,i,2,3,1.042);
  u.rect(x,y+141,206,52,0,i===slot?russet:wheat);
  u.text(pantry[i][0],x+103,y+165,23,i===slot?cream:cocoa,800,'center',192);
  u.hit(x,y,206,198,()=>{slot=i;screen='list';u.sound('tap');});
 }
 button(u,6,842,468,108,'返回原料清单',()=>{screen='list';u.sound('tap');});
}
function print(u,row,s){
 photo(u,u.top,269-u.top);
 rim(u,238,583);
 u.text(row[0]+'  /  '+s.amount+' '+row[3],240,300,32,cocoa,900,'center',411);
 u.text('配方缩放 '+Number((s.amount/row[2]).toFixed(3))+' 倍   ·   '+s.done.length+' 项备齐',240,348,21,russet,700);
 const n=row[4].length;
 for(let i=0;i<n;i++){
  const [d,q]=row[4][i],y=402+i*50;
  u.text(d,40,y,23,cocoa,600,'left',205);
  u.text(label(grams(q,row[2],s.amount),oz),440,y,24,cocoa,900,'right',186);
  u.line(40,y+25,440,y+25,'#debd9c',1);
 }
 u.text('仅换算净原料，火候和烘烤时间需另作调整。',240,772,19,'#79553e',600,'center',420);
 button(u,6,843,175,107,'新配方',()=>{screen='shelf';u.sound('tap');},wheat,25);
 button(u,196,843,277,107,'返回清单',()=>{screen='list';u.sound('tap');});
}
export function paint(u,feed){
 backdrop(u);
 const row=pantry[slot],s=levels[slot];
 if(feed)landing(u,row,s);
 else if(screen==='shelf')shelf(u);
 else if(screen==='print')print(u,row,s);
 else list(u,row,s);
}
