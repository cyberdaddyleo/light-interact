import {demo,people,amount,settle} from './ledger.js';
const deep=edition.palette[0],teal=edition.palette[1],orange=edition.palette[2],paper=edition.palette[3],fog='#e8ede7',blue=edition.palette[4],dim='#506b68';
const initial=()=>({paid:demo.slice(),size:edition.profile.size,preview:true,tab:'receipt',who:0,temp:0,notice:'',until:-1});
const s=initial();
const cap=n=>Math.max(0,Math.min(9999999,n));
const active=()=>s.paid.slice(0,s.size);
function update(u,i,v){s.paid[i]=cap(v);s.preview=false;u.sound('tap');}
function open(u,tab){s.tab=tab;u.sound('tap');}
function edit(u,i){s.who=i;s.temp=s.paid[i];open(u,'edit');}
function hit(u,x,y,w,h,label,cb,bg=teal,fg=paper,size=28){
 const v=u.down(x,y,w,h)?4:0;
 u.rect(x,y+6,w,h-10,21,'#163a3a24');
 u.rect(x,y+3+v,w,h-10,21,bg);
 u.text(label,x+w/2,y+h/2-3+v,size,fg,800,'center',w-19);
 u.hit(x,y,w,h,cb);
}
function broken(u,y,width=420){
 for(let k=0;k<width;k+=14)u.line(240-width/2+k,y,240-width/2+k+6,y,'#94aea2',1.49);
}
function backdrop(u,h=239){
 u.fill('#edebdb');
 // Thin laid-paper rules continue under the mobile safe area.
 for(let y=156;y<u.bottom+23;y+=36)u.line(u.left,y,u.right,y,'#6e9d9223',1.11);
 u.photo('postcard',u.left,u.top,u.right-u.left,h-u.top,.707,.54);
 u.rect(u.left,h-4,u.right-u.left,10,0,'#f9b549');
}
function stub(u,top,end){
 u.rect(4,top+7,472,end-top,28,'#2f605324');
 u.rect(4,top,472,end-top,28,paper,'#d7decd',1);
}
function emblem(u,x,y,k=1){
 const l=31*k;
 u.circle(x,y,l,null,'#157067',2.3);
 u.circle(x,y,l-4,null,'#157067',1);
 u.ellipse(x,y,6,16,teal,-.49);
 u.poly([[x-l*.72,y+7],[x+3,y-8],[x+l*.57,y-8],[x+l*.56,y-5],[x+3,y],[x-l*.72,y+11]],teal);
}
function feedView(u){
 const r=settle(active()),n=s.size;
 backdrop(u,294);
 u.ink('旅行分账单',17,91,48,paper,'#0a5457',6,4,364,900,'left','#05444ad9');
 u.rect(21,135,228,40,20,'#064d52e8');
 u.text('TRAVEL   /   '+n+' 人同行',135,154,19,'#fff1bf',800);
 stub(u,216,814);
 u.text('共花了多少',33,261,24,dim,700,'left');
 u.text('¥ '+amount(r.total),31,324,57,deep,900,'left',349);
 emblem(u,412,287,1.1);
 broken(u,375);
 for(const x of [4,476])u.circle(x,375,12,'#dfdfcf');
 u.text('伙伴',35,406,20,dim,800,'left');
 u.text('垫付金额 / 元',170,406,20,dim,800,'left');
 u.text('每次 10 元',410,406,19,dim,800,'center',110);
 const start=Math.min(n-3,Math.max(0,s.who-1));
 for(let j=0;j<Math.min(3,n);j++){
  const i=Math.max(0,start)+j,y=471+j*101;
  u.img('bag'+i,55,y-4,81,0,Math.sin(u.t*1.3+i)*.04);
  u.text(people[i],101,y,23,deep,800,'left',61);
  u.text(amount(s.paid[i]),169,y,28,deep,800,'left',123);
  for(let k=0;k<2;k++){
   const x=329+94*k,down=u.down(x-46,y-46,92,92);
   u.circle(x,y+(down?4:0),33,k?teal:'#e3efe6');
   u.line(x-12,y+(down?4:0),x+12,y+(down?4:0),k?paper:teal,4);
   if(k)u.line(x,y-12+(down?4:0),x,y+12+(down?4:0),paper,4);
   u.hit(x-46,y-46,92,92,()=>update(u,i,s.paid[i]+(k?1000:-1000)));
  }
  if(j<2)u.line(34,y+49,446,y+49,'#ccdace',1.2);
 }
 broken(u,728);
 const note=s.preview?'可调整示例金额，进去后能改人数':n>3?'当前显示其中三人，全部明细见结算单':'每人约 ¥ '+(r.total/100/n).toFixed(2);
 u.text(note,240,770,22,blue,700,'center',420);
 hit(u,7,845,466,103,'查看分账方案  ›',()=>{s.tab='receipt';u.sound('good');u.enter();},orange,paper,30);
}
function heading(u,caption,plain=false){
 backdrop(u,193);
 u.ink(caption,16,56,39,paper,'#12565a',5,3,384,900,'left');
 if(!plain){
  u.rect(18,98,243,38,19,'#105355ed');
  u.text(s.preview?'海边三日游  ·  示例':'本次旅行  ·  '+s.size+' 人',141,116,20,'#fff3cc',700,'center',216);
 }
}
function receipt(u){
 heading(u,'旅行结算单');stub(u,165,797);
 const r=settle(active());
 u.text('合计 / 元',31,211,22,dim,700,'left');
 u.text('人均约 / 元',449,211,22,dim,700,'right');
 u.text(amount(r.total),28,267,42,deep,900,'left',220);
 u.text((r.total/100/s.size).toFixed(2),450,267,38,teal,900,'right',193);
 broken(u,311);
 u.text('谁转给谁',32,350,26,deep,800,'left');
 u.text(r.pairs.length+' 笔转账',447,351,21,dim,700,'right');
 if(!r.pairs.length){
  u.img('bag0',195,498,158,0,-.21);u.img('bag1',303,503,154,0,.189);
  u.text(r.total?'已经平分啦':'还没有垫付记录',240,620,29,teal,800);
 }else{
  const gap=Math.min(117,328/r.pairs.length);
  const top=541-(r.pairs.length-1)*gap/2;
  r.pairs.forEach(([a,b,amt],j)=>{
   const y=top+j*gap;
   u.img('bag'+a,49,y,63);u.text(people[a],85,y,24,deep,800,'left',60);
   u.line(145,y,169,y,orange,3);u.line(163,y-6,170,y,orange,3);u.line(163,y+6,170,y,orange,3);
   u.text(people[b],195,y,24,deep,800,'left',67);
   u.text('¥ '+amount(amt),445,y,27,orange,900,'right',182);
  });
 }
 broken(u,713);
 const detail=r.remainder?'余 '+r.remainder+' 分，按成员顺序各多分摊 1 分':'每人的应付金额恰好相等';
 u.text(detail,240,753,21,dim,600,'center',414);
 hit(u,6,842,176,105,'新建',()=>open(u,'size'),'#d4e5dc',teal);
 hit(u,197,842,277,105,'修改垫付',()=>open(u,'list'));
}
function list(u){
 heading(u,'每人垫付了多少');stub(u,142,805);
 u.text('旅行伙伴',38,176,20,dim,700,'left');
 u.text('点一行改金额',442,176,20,dim,700,'right');
 const r=settle(active());
 const h=Math.min(135,583/s.size),start=495-h*s.size*.5;
 for(let i=0;i<s.size;i++){
  const y=start+h*(i+.5);
  if(u.down(16,y-h/2,448,h))u.rect(19,y-h/2+6,441,h-10,24,fog);
  u.img('bag'+i,62,y,Math.min(93,h*.93));
  u.text(people[i],117,y-1,27,deep,800,'left');
  u.text('¥ '+amount(s.paid[i]),407,y-15,27,deep,900,'right',223);
  u.text('应付 '+amount(r.shares[i]),407,y+18,19,dim,600,'right');
  u.text('›',436,y-1,44,teal,600);
  u.hit(16,y-h*.5,450,h,()=>edit(u,i));
  if(i<s.size-1)u.line(37,y+h/2,442,y+h/2,'#ccdace',1.2);
 }
 hit(u,6,841,180,105,'换人数',()=>open(u,'size'),'#d4e5dc',teal);
 hit(u,198,841,276,105,'算一算',()=>open(u,'receipt'));
}
function editor(u){
 heading(u,'调整垫付',true);stub(u,117,788);
 u.img('bag'+s.who,83,217,145,0,.045*Math.sin(2*u.t));
 u.text(people[s.who]+'  ·  垫付金额',166,174,22,dim,800,'left',283);
 u.text('¥ '+amount(s.temp),165,239,45,deep,900,'left',278);
 broken(u,315);
 u.text('点按增减，可精确到分',240,350,21,dim,600,'center',412);
 const steps=[100000,10000,1000,100,10,1];
 for(let j=0;j<6;j++){
  const x=19+(j%3)*149,y=380+(j>2?201:0),val=steps[j];
  for(let k=0;k<2;k++){
   const text=(k?'−':'+')+(val/100);
   hit(u,x,y+k*94,141,92,text,()=>{
    s.temp=cap(s.temp+(k?-1:1)*val);u.sound('tap');
   },k?'#f7dfcf':'#d9eee2',k?orange:teal,26);
  }
 }
 hit(u,6,841,131,105,'取消',()=>open(u,'list'),'#d4e5dc',teal,25);
 hit(u,146,841,128,105,'清零',()=>{s.temp=0;u.sound('tap');},'#ffebd8',orange,25);
 hit(u,283,841,191,105,'确定',()=>{update(u,s.who,s.temp);s.tab='list';});
}
function size(u){
 heading(u,'新建分账',true);stub(u,120,785);
 u.text('几个人一起出发？',240,184,33,deep,900);
 u.text('选择人数，另开一张空白账单',240,235,21,dim);
 for(let i=0;i<5;i++){
  const x=89+(i%3)*151,y=369+218*(i>2?1:0);
  u.rect(x-67,y-90,134,183,28,'#e3eee8');
  u.img('bag'+i,x,y-24,115);
  u.text((i+2)+' 人',x,y+55,27,teal,800);
  u.hit(x-69,y-97,138,194,()=>{Object.assign(s,initial(),{size:i+2,paid:Array(6).fill(0),preview:false,tab:'list'});u.sound('tap');});
 }
 hit(u,327,502,127,166,'示例',()=>{Object.assign(s,initial(),{tab:'list'});u.sound('tap');},'#f5dfbd',orange,25);
 u.text('新建后会清空当前账单',240,729,22,orange,700);
 hit(u,6,838,467,110,'保留当前账单',()=>open(u,'list'));
}
export function paint(u,feed){
 if(feed)feedView(u);
 else if(s.tab==='receipt')receipt(u);
 else if(s.tab==='list')list(u);
 else if(s.tab==='size')size(u);
 else editor(u);
}
