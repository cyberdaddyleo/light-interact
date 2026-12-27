import {styles,preset,apply,calculate} from './estimate.js';
const ink=edition.palette[0],jade=edition.palette[1],peach=edition.palette[2],warm=edition.palette[3],paper=edition.palette[4],muted='#5d7064',rule='#bbc5b1';
let p=preset(),page='dims',step=10,priceStep=100,changed=-4,note='';
function jump(u,id){page=id;u.sound('tap');}
const metre=cm=>(cm/100).toFixed(2);
const money=n=>(n/100).toFixed(2);
function floor(u){
 u.fill(warm);
 for(let i=-31;i<43;i++){
  u.line(u.left,i*44+(u.left-240)*.53,u.right,i*44+(u.right-240)*.53,'#7c9c9428',1);
  u.line(u.left,i*44-(u.left-240)*.53,u.right,i*44-(u.right-240)*.53,'#7c9c9428',1);
 }
}
function button(u,x,y,w,h,txt,cb,base=jade,color=paper,size=26){
 const press=u.down(x,y,w,h);
 u.rect(x,y+8+(press?3:0),w,h-14,21,'#112c2622');
 u.rect(x,y+4+(press?3:0),w,h-14,21,base);
 u.text(txt,x+w/2,y+h/2+(press?2:-2),size,color,800,'center',w-12);
 u.hit(x,y,w,h,cb);
}
function card(u,y,h){
 u.rect(4,y+6,472,h,26,'#38523d1a');
 u.rect(4,y,472,h,26,paper,'#cfcebb',1.6);
}
function title(u,name,code,y=17){
 u.line(15,y+1,15,y+63,peach,6);
 u.text(code,32,y+6,17,jade,800,'left',404);
 u.text(name,30,y+48,38,ink,900,'left',404);
}
function room(u,x,y,w){
 const age=u.t-changed;
 u.ellipse(x,y+w*.248,w*.361,w*.103,'#7e644a1c',-.032);
 u.img('room'+p.style,x,y,w*(age<.32?1-.034*Math.sin(age/.32*Math.PI):1));
}
function swatch(u,k,x,y){
 const [name,a,b,box,fen,tone]=styles[k],on=k===p.style;
 u.rect(x-54,y-53,108,108,22,on?jade:paper,on?jade:'#d6d4c5',1.55);
 const X=x-26,Y=y-38;
 for(let j=0;j<4;j++){
  u.rect(X+(j%2)*27,Y+Math.floor(j/2)*15,25,13,1,k===2&&(j===0||j===3)?'#fffbe4':tone,'#99815955',1);
 }
 u.text(name,x,y+10,21,on?paper:ink,800);
 u.text(a+'×'+b,x,y+34,18,on?'#deedc2':muted,600);
 u.hit(x-56,y-55,112,112,()=>{p=apply(p,k);changed=u.t;note='';u.sound('tap');});
}
function feedView(u,v){
 title(u,'瓷砖用量计算器','HOME STUDIO   /   地面铺贴');
 room(u,240,279,454);
 u.rect(12,397,149,54,14,jade);
 u.text('风格示意',86,424,21,paper,800);
 for(let j=0;j<4;j++)swatch(u,j,63+j*118,531);
 card(u,612,203);
 u.text(metre(p.length)+' × '+metre(p.width)+' 米',27,650,24,ink,800,'left',241);
 u.text('损耗 '+p.loss+'%',451,650,22,muted,600,'right',146);
 u.line(29,685,451,685,rule,1.25);
 const rows=[[v.pieces+' 片','含损耗用量'],[v.boxes+' 箱','整箱购入'],['¥'+money(v.total),'预计砖款']];
 rows.forEach(([a,b],i)=>{
  const x=[79,225,383][i];u.text(a,x,732,31,i===2?peach:jade,900,'center',i===2?167:130);
  u.text(b,x,778,20,muted,600,'center',139);
 });
 button(u,6,847,468,105,'修改尺寸和报价  ›',()=>{page='dims';u.sound('tap');u.enter();},jade,paper,30);
}
function compact(u,v,type){
 const summary=type==='quote';
 title(u,summary?'损耗和单价':'输入实际尺寸',summary?'02  /  包装参数':'01  /  矩形地面');
 room(u,393,113,183);
 u.text(metre(p.length)+' × '+metre(p.width)+' 米',17,127,26,muted,700,'left',266);
 u.text('砖型 '+p.a+' × '+p.b+' 厘米',17,167,23,jade,800,'left',260);
 card(u,206,109);
 u.text('整箱估算',25,234,19,muted,700,'left');
 u.text(v.boxes+' 箱  /  '+v.buy+' 片',24,278,28,ink,900,'left',227);
 u.text('¥ '+money(v.total),450,260,34,peach,900,'right',193);
}
function row(u,cy,id,name,unit,step,lo,hi){
 const left=60,right=420,w=91,n=p[id];
 const value=(id==='fen'?money(n):n)+' '+unit;
 u.text(name,126,cy,23,muted,700,'left',111);
 u.text(value,348,cy,26,ink,900,'right',134);
 for(const k of [-1,1]){
  const x=k<0?left:right,ok=k<0?n>lo:n<hi;
  u.circle(x,cy,33,ok?'#e4ece4':'#eeeae3');
  u.line(x-11,cy,x+11,cy,ok?jade:'#95a89d',4);
  if(k>0)u.line(x,cy-11,x,cy+11,ok?jade:'#95a89d',4);
  u.hit(x-w/2,cy-47,w,94,()=>{
   const z=p[id]+step*k;p[id]=Math.min(hi,Math.max(lo,z));
   if(p[id]===n){note='该项范围为 '+(id==='fen'?money(lo):lo)+' 至 '+(id==='fen'?money(hi):hi)+' '+unit;changed=u.t;u.sound('bad');}else{note='';u.sound('tap');}
  });
 }
}
function dims(u,v){
 compact(u,v,'dims');card(u,329,409);
 const settings=[['length','房间长','cm',20,5000],['width','房间宽','cm',20,5000],['a','砖长','cm',1,300],['b','砖宽','cm',1,300]];
 settings.forEach(([id,desc,unit,lo,hi],j)=>{
  row(u,383+101*j,id,desc,unit,step,lo,hi);
  if(j<3)u.line(28,434+j*101,452,434+j*101,'#dbdfd4',1);
 });
 const tip=note&&u.t-changed<2?note:'尺寸单位为厘米，左下可切换步长';
 u.text(tip,240,782,21,muted,700,'center',459);
 button(u,6,837,184,109,'步长 '+step+' cm',()=>{step=step===10?1:10;u.sound('tap');},'#dae6d8',jade,24);
 button(u,205,837,269,109,'包装与单价',()=>jump(u,'quote'));
}
function quote(u,v){
 compact(u,v,'quote');card(u,329,474);
 row(u,389,'loss','留损耗','%',1,0,50);
 row(u,493,'box','每箱','片',1,1,120);
 row(u,597,'fen','每片','元',priceStep,0,999999);
 for(let i=0;i<3;i++)u.line(32,442+i*103,448,442+i*103,'#dbdfd4',1);
 u.text('调价步长',65,712,21,muted,700,'center',105);
 [1000,100,10,1].forEach((val,j)=>{
  const x=112+j*90;
  const sel=val===priceStep;
  button(u,x,670,88,91,'¥'+val/100,()=>{priceStep=val;u.sound('tap');},sel?jade:'#e3ece4',sel?paper:jade,20);
 });
 u.text(note&&u.t-changed<2?note:'单价按每片填写，请核对实际包装。',240,781,19,muted,700,'center',428);
 button(u,6,837,184,109,'上一步',()=>jump(u,'dims'),'#dae6d8',jade);
 button(u,205,837,269,109,'看采购明细',()=>jump(u,'summary'));
}
function summary(u,v){
 title(u,'地砖采购单','03  /  用量估算');
 u.text(metre(p.length)+' × '+metre(p.width)+' 米',17,131,28,jade,800,'left',240);
 room(u,367,105,215);
 card(u,201,591);
 const list=[
  ['地面面积',v.area/10000+' ㎡'],['单片面积',v.unit/10000+' ㎡'],
  ['按面积向上取整',v.exact+' 片'],['含 '+p.loss+'% 损耗',v.pieces+' 片'],
  ['每箱 '+p.box+' 片',v.boxes+' 箱  /  '+v.buy+' 片'],
  ['整箱多出',v.extra+' 片'],['砖款合计','¥ '+money(v.total)]
 ];
 list.forEach(([n,x],j)=>{
  const y=246+j*65;
  u.text(n,33,y,23,j===6?ink:muted,700,'left',192);
  u.text(x,445,y,j===6?35:25,j===6?peach:ink,900,'right',228);
  if(j!==6)u.line(33,y+32,443,y+32,'#d7ddce',1.2);
 });
 u.text('按净面积加损耗后进位，整箱计费。',240,717,20,muted,600,'center',406);
 u.text('不含人工、辅料和异形切割，铺贴前须复尺。',240,756,19,muted,600,'center',420);
 button(u,7,839,186,109,'更换砖型',()=>jump(u,'style'),'#dae6d8',jade);
 button(u,209,839,263,109,'修改参数',()=>jump(u,'dims'));
}
function style(u,v){
 title(u,'更换砖型','SAMPLE LIBRARY  /  饰面示意');
 room(u,240,320,476);
 for(let j=0;j<4;j++)swatch(u,j,63+j*118,616);
 u.text('预设同步更新砖尺寸、每箱片数和参考价。',240,732,21,muted,700,'center',455);
 u.text('切换后可以再按实际包装修改。',240,771,21,muted);
 button(u,7,837,466,109,'核对尺寸',()=>jump(u,'dims'));
}
export function paint(u,feed){
 const v=calculate(p);floor(u);
 if(feed)feedView(u,v);
 else if(page==='dims')dims(u,v);
 else if(page==='quote')quote(u,v);
 else if(page==='style')style(u,v);
 else summary(u,v);
}
