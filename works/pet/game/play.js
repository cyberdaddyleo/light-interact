import {wishes,asks,reactions,actions,kinds,growth} from './care.js';
const gold=edition.palette[0],ink=edition.palette[1],ivory=edition.palette[2],pale=edition.palette[3];
let log=[],stats=growth(log),stamp=0,book=false,via=-1,tick=-5,old=0,petTime=-5,view=-1;
function background(u){
 u.bg();
 for(let i=0;i<42;i++){
  const span=u.right-u.left+26,x=u.left-13+(50+i*143.7+6*u.t)%span;
  const y=u.bottom+27-((i*31.8+u.t*(8+3*(i%4)))%(u.bottom-u.top+60)),r=(.82+.41*Math.cos(u.t*2.2+i*58))*(2.1+i%5);
  if(i%3===0)u.ray(x,y,r,'#fff8bd',u.t*.183);
  else u.circle(x,y,r*.57,i%2?'#fff5d795':'#fffcfa94');
 }
}
function plate(u,x,y,w,h,r,base='#563671eb',edge='#ffefbb'){
 u.rect(x-w/2,y-h/2+4,w,h,r,'#47236257');
 u.rect(x-w/2,y-h/2,w,h,r,base,edge,2.6);
}
function button(u,txt,x,y,w,cb,rose=false){
 const press=u.down(x-w/2,y-56,w,112),a=y+(press?6:0);
 plate(u,x,a,w,84,44,rose?'#be4777':'#653982',gold);
 u.rect(x-w/2+4,a-38,w-8,66,38,rose?'#f58baa':'#9163c1','#ffe7ed',1.6);
 u.ellipse(x,a-20,w*.374,11,'#fff9ff24');
 if(w>=335){
  u.ray(x-w*.389,a-3,11,'#fffccb',.12);u.ray(x+w*.389,a-3,11,'#fffccb',.11);
 }
 u.ink(txt,x,a-6,w>285?35:28,ivory,rose?'#8d335c':ink,4.2,2.7,w>285?w-84:w-22);
 u.hit(x-w/2,y-56,w,112,cb);
}
function care(u,j){
 if(log.length>=6)return;
 old=stats.model;tick=u.t;via=j;log.push(j);stats=growth(log);
 if(log.length===6){
  stamp|=1<<stats.family;u.record(stamp);u.sound('win');
 }else u.sound(old!==stats.model?'chime':j===wishes[log.length-1]?'good':'tap');
}
function pet(u,form,finished){
 const step=u.t-tick,age=u.t-petTime;
 const jump=Math.max(0,1-step/.75),pounce=Math.max(0,1-age/.55);
 const tr=old!==form&&step<.78;
 const zoom=(finished?388:354)+3*Math.sin(2.69*u.t);
 const x=240+6*Math.sin(.94*u.t);
 const y=(finished?374:376)+Math.sin(1.84*u.t)*7-(jump+pounce)*15*Math.sin((jump+pounce)*Math.PI);
 u.ellipse(240,515,117+9*Math.sin(1.84*u.t),22,'#9859ae31');
 u.ellipse(240,518,88,13,'#51276620');
 if(tr){
  u.fog(240,379,260,'#ffe7c597');
  u.img('p'+old,x,y,zoom,0,-.067,1-step/.73);
 }
 u.img('p'+form,x,y,zoom,0,Math.sin(1.53*u.t)*.052+(jump+pounce)*Math.sin(17*u.t)*.056,tr?Math.min(1,step/.45):1);
 if(step<1.07||age<.96){
  const p=Math.min(step,age)/1.07;
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,d=107+p*124+21*Math.cos(i*14);
   u.img(i%3?'star':'heart',x+d*Math.cos(a),y+d*Math.sin(a)-p*39,54*(1-p)+5,0,(i%2?1:-1)*p*.65,1-p);
  }
  if(step<.52&&via>=0){
   const f=step/.52;
   u.img('p'+(8+via),[82,240,398][via]*(1-f)+f*x,706-296*f-78*Math.sin(Math.PI*f),96-36*f,0,1.54*f,1-f*f);
  }
 }
 u.hit(66,214,348,305,()=>{petTime=u.t;u.sound('chime');});
}
function header(u,feed){
 if(feed)u.img('logo',240,72,387);
 else {
  plate(u,240,63,438,103,42);
  u.text('云端成长日记',240,40,22,'#fff5bd',800);
  for(let i=0;i<6;i++){
   const x=80+64*i;
   u.circle(x,82,22,i===log.length?'#a769b4':'#382057',i===log.length?'#ffdb8d':'#b095df',1.8);
   if(i<log.length)u.img('p'+(8+log[i]),x,82,44);
   else u.text(i+1,x,81,20,ivory,800);
  }
 }
}
function metrics(u){
 const chars=['甜蜜','活力','美梦'];
 for(let j=0;j<3;j++){
  const x=83+j*157;
  plate(u,x,163,142,52,24,'#462664eb','#ffd9d0');
  u.text(chars[j],x-18,162,22,ivory,800);
  u.ink(stats.n[j],x+37,161,25,gold,ink,2,1);
 }
}
function regular(u,feed){
 header(u,feed);metrics(u);pet(u,stats.model,false);
 let day=log.length,w=wishes[day];
 plate(u,240,590,445,102,40,'#fff8eeed','#ffffff');
 u.img('p'+(8+w),66,596,82);
 u.text('第 '+(day+1)+' 天的心愿',263,566,21,'#ac5471',800);
 u.text(asks[w],270,606,25,ink,900,'center',358);
 for(let j=0;j<3;j++){
  const x=82+j*158,Y=742+(u.down(x-73,659,146,158)?7:0);
  plate(u,x,Y,144,154,41,['#cf5989','#439e9c','#815eb2'][j],ivory);
  u.rect(x-68,Y-73,136,95,35,['#ffe3f0','#d0fff2','#ecdfff'][j]);
  u.img('p'+(8+j),x,Y-26+3*Math.sin(u.t*2.531+j),108,0,.064*Math.sin(1.94*u.t+j));
  u.ink(actions[j],x,Y+46,28,'#fff9dc',['#9d385f','#227373','#563983'][j],2,2,122);
  u.hit(x-74,659,148,164,()=>care(u,j));
 }
 if(feed)button(u,day?'继续养成':'陪伴六天',240,893,363,()=>{u.sound('tap');u.enter();});
 else {
  const recent=via!==-1&&u.t-tick<1.52;
  const title=recent?reactions[via]:'已实现 '+stats.wish+' 个心愿';
  plate(u,240,895,451,97,35,'#4c3162e6','#ffdfc9');
  u.text(title,172,875,22,ivory,800,'center',287);
  u.text('每次选一种，六天后长大',172,911,19,'#f4d8ff',700,'center',276);
  u.line(316,863,316,922,'#e2b5e0',1.6);
  u.img('star',380,871,43);u.text('图鉴',380,911,22,ivory,800);
  u.hit(319,838,142,113,()=>{u.sound('tap');book=true;});
 }
}
function finished(u,feed){
 const [name,tell,why]=kinds[stats.family];
 u.ink('长大啦',240,56,29,gold,ink,4,2);
 u.ink(name,240,126,49,ivory,'#563c7a',8,5,450);
 pet(u,stats.model,true);
 plate(u,240,675,446,249,48,'#fff9f4ee','#fffbf1');
 u.text(tell,240,600,24,ink,900,'center',397);
 u.line(47,632,430,632,'#e0b2bd',1.3);
 u.text('甜蜜 '+stats.n[0]+'     活力 '+stats.n[1]+'     美梦 '+stats.n[2],240,674,25,'#89518b',800);
 u.img('heart',113,732,56);
 u.text('实现了 '+stats.wish+' / 6 个心愿',267,732,24,ink,800,'center',260);
 if(feed)button(u,'查看图鉴',240,890,355,()=>{book=true;u.enter();u.sound('tap');});
 else{
  button(u,'看图鉴',117,891,208,()=>{u.sound('tap');book=true;});
  button(u,'再养一只',360,891,220,()=>{
   u.sound('chime');old=stats.model;log=[];stats=growth(log);tick=u.t;via=-1;view=-1;
  },true);
 }
}
function album(u,feed){
 const code=stamp|u.best;
 u.ink('星云图鉴',240,68,46,ivory,ink,7,4);
 u.ink('你已遇见 '+[0,1,2,3].filter(j=>(code>>j)&1).length+' / 4 种形态',240,129,24,'#fff7db','#664069',4,2);
 for(let i=0;i<4;i++){
  const x=124+i%2*233,y=323+Math.floor(i/2)*323;
  const got=(code>>i)&1;
  plate(u,x,y,213,300,44,got?'#fff7eeed':'#462660cc',got?'#ffdead':'#ddc6eb');
  u.img('p'+(i+4),x,y-36,206,0,0,got?1:.28);
  u.text(got?kinds[i][0]:'未点亮',x,y+64,26,got?ink:ivory,900,'center',195);
  u.text(kinds[i][2],x,y+113,19,got?'#93466f':'#ffe6ff',800,'center',194);
 }
 button(u,'回到云端',240,888,361,()=>{book=false;u.sound('tap');if(feed)u.enter();});
}
export function paint(u,feed){
 background(u);
 if(book)album(u,feed);
 else if(log.length===6)finished(u,feed);
 else regular(u,feed);
}
