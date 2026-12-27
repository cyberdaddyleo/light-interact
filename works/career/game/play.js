import {roles,tasks,report,top,count} from './work.js';
const blue=edition.palette[0],ink=edition.palette[1],dim='#576987',yellow=edition.palette[2],tape='#ffd974bc',cream=edition.palette[3],graph=edition.palette[4],wall='#f6f2e7';
const colors=['#fb8e81','#87bcff','#ffd44c','#68cdae'];
const pais=['#ffe1d4','#d8e8ff','#fff0bc','#d5f4e7'];
const a=[];
let phase='task',choice=-1,at=-2;
function paper(u){
 u.fill(wall);const s=33;
 for(let x=240-Math.ceil((240-u.left)/s)*s;x<=u.right;x+=s)u.line(x,u.top,x,u.bottom,graph,1.27);
 for(let y=9-Math.ceil((9-u.top)/s)*s;y<=u.bottom;y+=s)u.line(u.left,y,u.right,y,graph,1.27);
}
function stamp(u,x,y,text,r,fg=blue,bg=cream,angle=-.2){
 const c=u.ctx;c.save();c.translate(x,y);c.rotate(angle);
 u.circle(0,0,r,bg,fg,3.1);u.circle(0,0,r-6,null,fg,1.6);
 for(const d of [-1,1])u.ray(0,d*r*.53,r*.13,fg,0,4,.4);
 u.text(text,0,-1,r*.45,fg,900,'center',r*1.56);c.restore();
}
function shot(u,i,x,y,w,h,zoom=1.032){
 u.photo('cards',x,y,w,h,.5,[.432,.564,.53,.453][i],i,2,2,zoom);
}
function tag(u,t,x,y,w,h=40,bg=blue,fg=cream){
 u.rect(x,y,w,h,h*.36,bg);
 u.text(t,x+w/2,y+h/2-1,h*.478,fg,800,'center',w-16);
}
function button(u,x,y,w,name,fn,hot=true){
 const down=u.down(x,y,w,101)?4:0;
 u.rect(x+1,y+15,w-2,79,20,ink);
 u.rect(x,y+9+down,w-2,79,20,hot?blue:cream,ink,2.5);
 u.text(name,x+w/2,y+47+down,25,hot?cream:ink,800,'center',w-19);
 u.hit(x,y,w,101,fn);
}
function choose(u,i){
 a.push(i);at=u.t;u.sound('stamp');
 if(a.length===6){
  if(top(count(a)).length>1)phase='tie';
  else {phase='result';u.sound('shimmer');}
 }
}
function reset(u){a.length=0;phase='task';at=-3;choice=-1;u.sound('tap');}
function back(u){
 if(!a.length)return;
 if(choice>=0){choice=-1;phase='tie';}
 else {a.pop();phase='task';}
 u.sound('tap');at=u.t;
}
function title(u,q){
 u.rect(15,46,227,19,4,yellow);
 u.ink('天赋工作室',15,39,40,ink,null,1,0,245,900,'left');
 tag(u,q===6?'加试任务':'任务   0'+(q+1)+' / 06',308,15,160,53);
 for(let i=0;i<6;i++){
  const x=17+i*75.5;
  u.rect(x,95,67,10,5,i<q?colors[a[i]]:i===q?blue:'#d9d7cc');
 }
}
function task(u,row,idx){
 const [id,one,two]=row,x=10,y=211+idx*290,w=460,h=250;
 const age=Math.max(0,u.t-at);
 const v=(u.down(x,y,w,h)?5:0)+Math.max(0,1-age/.226)**2*14;
 const ty=y+v,left=idx===0;
 u.rect(x+2,y+6,w,h,21,ink);u.rect(x,ty,w,h,21,pais[id],ink,2.6);
 const mx=left?x+12:x+w-227;u.rect(mx,ty+12,215,226,9,cream,ink,1.7);
 shot(u,id,mx+6,ty+18,203,214);
 const c=u.ctx;c.save();c.translate(mx+107,ty+9);c.rotate(left?-.058:.063);u.rect(-43,-10,86,20,1,tape);c.restore();
 const cx=left?356:124;
 u.circle(cx,ty+45,23,colors[id],ink,2);u.text(idx?'B':'A',cx,ty+43,23,ink,900);
 u.text(one,cx,ty+103,25,ink,800,'center',206);u.text(two,cx,ty+140,25,ink,800,'center',206);
 tag(u,'接下这份任务',cx-82,ty+181,164,44,ink,cream);u.hit(x,y,w,h,()=>choose(u,id));
}
function tasksView(u,feed){
 title(u,a.length);
 u.text(tasks[a.length][0],240,151,27,ink,800,'center',451);
 task(u,tasks[a.length][1],0);task(u,tasks[a.length][2],1);
 stamp(u,240,481,'OR',32,ink,cream,-.12);
 u.text('太空展策划组   /   选你更想亲手做的事',240,803,20,dim,600,'center',443);
 if(feed){
  button(u,6,843,468,a.length?'继续任务   ·   看我的方向':'进入工作室',()=>{u.sound('good');u.enter();});
 }else if(a.length){
  button(u,6,843,189,'上一题',()=>back(u),false);
  u.text('兴趣探索，仅供娱乐',341,892,20,dim,700,'center',245);
 }else u.text('凭兴趣来选，没有标准答案',240,902,22,blue,600);
}
function tie(u,feed){
 const group=top(count(a));title(u,6);
 u.ink('如果还能多留一天',240,162,34,ink,null);
 u.text('有几项并列第一，最后一件事由你选。',240,218,21,dim,600,'center',440);
 group.forEach((id,i)=>{
  const y=264+i*179+(3-group.length)*62,v=u.down(9,y,460,159)?4:0;
  u.rect(12,y+6,456,155,16,ink);u.rect(9,y+v,456,155,16,pais[id],ink,2.5);
  shot(u,id,20,y+12+v,132,130);
  u.text(roles[id][4],176,y+56+v,27,ink,800,'left',257);
  u.text('我选这件',176,y+106+v,20,dim,700,'left');
  u.line(394,y+107+v,436,y+107+v,ink,3);u.line(428,y+99+v,436,y+107+v,ink,3);u.line(428,y+115+v,436,y+107+v,ink,3);
  u.hit(9,y,462,159,()=>{choice=id;phase='result';u.sound('shimmer');});
 });
 if(feed)button(u,6,843,468,'继续挑战',()=>u.enter());
 else button(u,6,843,468,'回到第六题',()=>back(u),false);
}
function score(u,y,r){
 for(let j=0;j<4;j++){
  const x=72+j*112;
  u.text(roles[j][1],x,y,20,ink,700);
  for(let k=0;k<3;k++)u.rect(x-38+k*27,y+25,22,17,5,k<r.scores[j]?colors[j]:'#e7e4dd',ink,1.5);
 }
}
function result(u,feed){
 const r=report(a,choice),i=r.main,s=roles[i];
 shot(u,i,u.left,u.top,u.right-u.left,326-u.top);
 u.rect(10,10,182,49,23,cream);u.text('天赋工作室',101,33,23,ink,800);
 u.rect(6,287,468,541,20,ink);u.rect(5,281,468,541,20,cream,ink,2.4);
 stamp(u,400,294,'入选',47,blue,cream,.187);
 u.text('你最想体验的角色',30,328,20,dim,700,'left');
 u.rect(29,392,s[0].length*40,15,1,colors[i]);
 u.ink(s[0],28,380,40,ink,null,0,0,403,900,'left');
 u.wrap(s[2],30,449,23,ink,414,33,600,'left');
 score(u,577,r);u.text(r.first.length===1?'你还偏爱  '+r.second:'并列最高，你在加试中选了'+s[1],240,655,19,dim,700,'center',412);
 u.rect(23,685,431,117,16,pais[i]);u.text('周末做个小实验',41,710,19,blue,800,'left');
 u.wrap(s[3],41,750,22,ink,399,30,700,'left');
 if(feed)button(u,6,843,468,'查看我的工作证',()=>{phase='card';u.enter();});
 else{
  button(u,6,843,140,'改答案',()=>back(u),false);
  button(u,153,843,126,'重测',()=>reset(u),false);
  button(u,286,843,188,'领工作证',()=>{phase='card';u.sound('stamp');});
 }
}
export function canExport(){return phase==='result'||phase==='card';}
export function drawCard(u){
 const r=report(a,choice),i=r.main,s=roles[i];
 u.fill(pais[i]);u.rect(15,23,450,913,26,ink);u.rect(12,15,450,913,26,cream,ink,3);
 u.rect(193,33,94,18,9,pais[i],ink,2.4);
 u.text('太空展  /  一日工作证',34,88,26,ink,900,'left');tag(u,'PASS  0'+(i+1),318,64,123,46);
 shot(u,i,33,131,407,385);u.rect(33,131,407,385,0,null,ink,2);
 stamp(u,383,489,'准入',64,blue,cream,-.191);
 u.ink(s[0],236,592,39,ink,null);
 u.text(s[5],236,649,23,dim,700);score(u,727,r);
 u.line(36,800,440,800,ink,1.7);
 u.text('我想试试',237,835,20,blue,700);
 u.text(s[3],237,882,21,ink,800,'center',396);
}
export function paint(u,feed){
 paper(u);
 if(phase==='task')tasksView(u,feed);
 else if(phase==='tie')tie(u,feed);
 else if(phase==='result'||feed)result(u,feed);
 else {
  drawCard(u);
  u.text('点击工作证返回',240,949,17,ink,600);
  u.hit(5,5,470,950,()=>{phase='result';u.sound('tap');});
 }
}
