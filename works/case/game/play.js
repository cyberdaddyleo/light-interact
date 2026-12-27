import {evidence,questions,resolve,endings} from './dossier.js';
const ink=edition.palette[0],green=edition.palette[1],dark=edition.palette[2],gold=edition.palette[3],lemon=edition.palette[4],line='#9d804b',paper='#fff2d0';
let focus=-1,seen=0,page=0,feedId=-1,answers=[],mask=0,at=-2;
const visited=i=>(seen&(1<<i))!==0;
function go(u,i,s='whizz'){page=i;u.sound(s);at=u.t;}
function examine(u,i,feed){
 if(feed)feedId=feedId===i?-1:i;
 if(page===0||!feed)focus=feed?feedId:focus===i?-1:i;
 u.sound(visited(i)?'whizz':'stamp');seen|=1<<i;at=u.t;
}
function restart(u){seen=page=0;answers=[];focus=feedId=-1;go(u,0);}
function shot(u,i,x,y,w,h,zoom=1.036){
 u.photo(i<4?'A':'B',x,y,w,h,.5,i===5?.31:i===6?.24:i===4?.32:.54,i%4,2,2,zoom);
}
function deco(u,y){
 for(let k of [-1,1]){
  u.line(240+k*54,y,240+k*218,y,line,1.6);
  u.line(240+k*83,y+6,240+k*160,y+6,line,1);
  u.poly([[240+k*18,y],[240+k*27,y-8],[240+k*50,y],[240+k*27,y+8]],null,gold,1.6);
 }
 for(let j=-2;j<=2;j++){
  const a=j*.47;
  u.poly([[240,y+9],[240+Math.sin(a-.21)*23,y+6-Math.cos(a-.21)*23],[240+Math.sin(a+.21)*23,y+6-Math.cos(a+.21)*23]],gold,ink,1);
 }
}
function backdrop(u,frame,big=false){
 const w=u.right-u.left,h=big?453:408;
 u.fill(ink);
 for(let x=0;x<Math.max(-u.left,u.right-480)+17;x+=28){
  for(let k of [-1,1]){
   const X=k===1?480+x:-x;
   u.line(X,h,X,u.bottom,'#0b3534',2);
   for(let y=h;y<u.bottom+50;y+=164)u.poly([[X,y],[X+14,y+83],[X,y+164],[X-14,y+83]],null,'#103836',1.6);
  }
 }
 shot(u,frame,u.left,u.top,w,h-u.top,1.04+.015*Math.sin(u.t*.68));
 for(let n=0;n<22;n++){
  const x=u.left+((n*97.13+u.t*3)%w),y=h-((n*158.5+u.t*(4+n%7))%(h-u.top));
  u.circle(x,y,1.2+.78*Math.cos(n+u.t),'#ffe18d8c');
 }
 const age=u.t-at;
 if(age>=0&&age<.18)u.rect(u.left,u.top,w,h-u.top,0,'rgba(25,15,8,'+(.63-age*3.5)+')');
 u.line(u.left,h,u.right,h,gold,4);u.line(u.left,h+7,u.right,h+7,line,1);
 u.rect(92,h-20,296,41,1,ink,gold,2);
 for(let x of [112,368])u.ray(x,h,7,gold);
 return h;
}
function button(u,label,x=7,w=466,fn,bright=true){
 const y=834,h=108,d=u.down(x,y,w,h)?4:0;
 const K=bright?ink:gold;
 u.rect(x,y+d+8,w,91,4,bright?gold:green,gold,2);
 u.rect(x+6,y+14+d,w-12,79,2,null,bright?line:'#887549',1.4);
 u.ink(label,x+w/2,y+53+d,28,K,null,0,0,w-39,900);
 u.hit(x,y,w,h,fn);
}
function gallery(u,feed){
 const wit=!feed&&page===1,slot=wit?3:0,sel=feed?feedId:focus;
 const num=Number(visited(slot))+Number(visited(slot+1))+Number(visited(slot+2));
 const top=backdrop(u,sel<0?0:sel+1);
 u.text((wit?'询问证人':'勘查现场')+'     '+num+' / 3',240,top-1,21,lemon,800);
 const head=sel<0?(wit?'三份口供':'消失的画'):evidence[sel][1];
 const lines=sel<0?(wit?['三个人都说自己没碰过画框。','案发前一刻，谁进过侧门？','依次听完三份口供，再提交推理。']:edition.profile.intro):evidence[sel][2];
 u.ink(head,240,467,sel<0?49:39,lemon,dark,3,2,451,900);
 for(let i=0;i<3;i++)u.text(lines[i],240,530+i*37,24,paper,500,'center',454);
 for(let j=0;j<3;j++){
  const x=7+j*158,i=slot+j,y=645+(u.down(x,643,150,182)?4:0),on=sel===i;
  u.rect(x,y,149,171,4,on?gold:green,on?lemon:line,on?3:2);
  shot(u,i+1,x+6,y+6,137,112,1.04);
  u.ink(evidence[i][0],x+74.5,y+142,23,on?ink:lemon,null,0,0,136,800);
  if(visited(i)){
   u.circle(x+125,y+23,15,'#a43522',gold,1.6);
   u.line(x+118,y+23,x+123,y+28,paper,2.8);u.line(x+123,y+28,x+132,y+18,paper,2.8);
  }
  u.hit(x,642,150,184,()=>examine(u,i,feed));
 }
 if(feed){
  button(u,page!==0?'接着查案':num===3?'进馆询问证人':'进馆调查',7,466,()=>{
   if(page===0&&num===3){focus=-1;page=1;}
   else if(page===0)focus=feedId;
   u.sound('whizz');u.enter();
  });
  return;
 }
 const advance=()=>{
  if(num<3){examine(u,[slot,slot+1,slot+2].find(i=>!visited(i)),false);return;}
  focus=-1;if(wit)answers=[];go(u,page+1);
 };
 if(wit)button(u,'查证物',7,145,()=>{focus=-1;go(u,0);},false);
 button(u,num<3?wit?'询问下一位':'查下一件证物':wit?'开始推理':'去听口供',wit?164:7,wit?309:466,advance);
}
function deduction(u){
 const p=page-2,qs=questions[p],h=backdrop(u,[0,1,3][p]);
 u.text('推理档案    0'+(p+1)+'  /  03',240,h-1,20,lemon,700);
 u.ink(qs[0],240,473,34,lemon,null,0,0,456,800);
 u.text(qs[1],240,525,22,paper,500,'center',456);
 qs[2].forEach((name,i)=>{
  const x=7+i*158,y=u.down(x,568,150,185)?571:566;
  u.rect(x,y,149,184,5,green,gold,2);
  if(!p)shot(u,4+i,x+6,y+6,137,121,1.04);
  else{
   const j=[6,4,2][i];
   u.poly([[x+74,y+18],[x+117,y+63],[x+74,y+107],[x+31,y+63]],null,line,1.7);
   u.ray(x+74,y+63,29,'#1a5552',0,j,.7);
   u.ink('ABC'[i],x+75,y+62,34,lemon,null);
  }
  u.text(name,x+74,y+152,24,paper,800,'center',134);
  u.hit(x,560,149,200,()=>{
   answers[p]=i;answers.length=p+1;
   if(p===2){
    const e=resolve(answers);mask|=1<<e;u.record(mask);
    go(u,5,e===3?'win':'stamp');
   }else go(u,page+1,'stamp');
  });
 });
 const notes=answers.map((n,i)=>questions[i][2][n]).join('   /   ');
 u.text(notes||'点选一项，写进调查笔记',240,798,21,gold,700);
 button(u,'翻看证物',7,211,()=>{focus=-1;go(u,0);},false);
 button(u,p?'上个问题':'重听口供',230,243,()=>{focus=-1;answers.pop();go(u,page-1);},false);
}
function finale(u){
 const e=resolve(answers),[t,f,lines]=endings[e],h=backdrop(u,f,true);
 const count=endings.filter((_,i)=>(mask|u.best)&(1<<i)).length;
 u.text('结局 0'+(e+1)+'   ·   已见 '+count+' / 4',240,h,20,lemon,700);
 u.ink(t,240,527,47,lemon,null);deco(u,585);
 lines.forEach((s,i)=>u.text(s,240,644+42*i,25,paper,600,'center',457));
 u.text(answers.map((n,i)=>questions[i][2][n]).join('    /    '),240,789,21,gold,700,'center',453);
 button(u,'再查现场',7,210,()=>restart(u),false);
 button(u,'重新推理',230,243,()=>{answers=[];go(u,2);});
}
export function paint(u,feed){
 if(feed||page<2)gallery(u,feed);
 else if(page<5)deduction(u);
 else finale(u);
}
