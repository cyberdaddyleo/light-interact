// 每个场景有三份 Blender 预渲染。试换配色只改变预览，确认后才计入结果。
import {data as d} from './content.js';
import {S,select,permutation} from './score.js';
import {ink,paper,accent,card,shadow,ribbon,cover,pill,backdrop,choice,drawImage} from './style.js';
const labels=['清晨','桌面','汽水','花束','衣橱','灯光','歌单','傍晚','签名'];
function tint(u,i,n){
 const cols=d.questions[i][n+1].split(',').map(c=>'#'+c);
 const x=u.left,w=u.right-x;
 u.rect(x,u.top,w,339-u.top,0,cols[2]);
 const Y=Math.max(-63,u.top),a=Math.min(1,Math.max(0,(u.t-S.since)/.254));
 const cy=(318+Y)/2-9,full=Math.min(521,w*.9,(358-Y)*1.408);
 u.circle(240,cy,full*.29,cols[1]+'30');
 u.circle(240,cy,full*.37,null,'#fff9ea80',1.8);
 for(const side of [-1,1])for(let j=0;j<3;j++){
  u.ray(240+(175+18*j)*side,cy-66+81*j+(1-side)*23,j===1?10:5,'#fffee7db');
 }
 const py=cy+full*.246;
 u.ellipse(240,py,full*.27,full*.035,cols[0]+'4a');
 u.img('tint'+(3*i+n),240,cy+6*(1-a),full*(.94+.06*a),0,0,.76+.24*a);
 u.rect(x,322,w,16,0,cols[0]);
 u.rect(x,322,w/3,16,0,cols[2]);
 u.rect(x+w/3,322,w/3,16,0,cols[1]);
}
function confirm(u){
 if(S.just<0)return;
 select(S.just);
 S.just=-1;S.since=u.t;
 u.sound(S.phase==='result'?'shimmer':'good');
}
export function activity(u,feed){
 const i=S.selections.length;
 const complete=i===d.questions.length;
 if(feed&&(complete||i)){
  cover(u,3,392);
  u.ink(complete?'你的配色卡已调好':'画册已收下 '+i+' 组颜色',240,477,36,ink,null);
  u.text('COLOUR DIARY',240,542,20,accent,800);
  S.selections.forEach((v,k)=>{
   const x=240-i*24.5+k*49;
   d.questions[k][v+1].split(',').forEach((c,l)=>u.rect(x,603+53*l,48,53,0,'#'+c));
  });
  ribbon(u,complete?'打开配色卡':'继续试色',()=>{u.sound('tap');u.enter();});return;
 }
 backdrop(u);
 if(feed&&S.just<0)cover(u,3,330);
 else tint(u,i,S.just<0?(i?S.selections[i-1]:0):S.just);
 if(feed){
  u.ink(d.title,240,375,39,ink,null);
  u.text('先点色票试色   /   共 9 组小场景',240,424,20,accent,700);
 }else{
  u.text('NO. 0'+(i+1)+'    /   '+labels[i],12,381,21,accent,700,'left');
  for(let n=0;n<9;n++){
   const x=187+32*n;
   if(n<i){
    const c=d.questions[n][1+S.selections[n]].split(',');
    c.forEach((v,j)=>u.rect(x,363+j*11,26,11,0,'#'+v));
   }else u.rect(x,363,25,33,2,shadow+'59',i===n?ink:shadow,1.4);
  }
  u.ink(d.questions[i][0],240,440,29,ink,null,0,0,458,800);
 }
 permutation(i).forEach((n,j)=>{
  choice(u,d.questions[i][1+n],j,()=>{S.just=n;S.since=u.t;u.sound('tap');},true);
  if(S.just===n){
   const y=480+j*114;
   u.rect(8,y,464,94,16,null,ink,4.5);u.circle(54,y+47,25,ink);
   u.line(43,y+48,51,y+56,card,4);u.line(51,y+56,66,y+38,card,4);
  }
 });
 if(feed){
  ribbon(u,S.just<0?'进入试色间':'收下这组，去下一页',()=>{if(S.just>=0)confirm(u);else u.sound('tap');u.enter();});
 }else{
  if(i)pill(u,7,833,148,108,'上一个',()=>{S.just=S.selections.pop();S.since=u.t;u.sound('tap');},false,24);
  const x=i?168:7,w=i?305:466;
  if(S.just>=0)pill(u,x,833,w,108,i<8?'收下这组':'生成配色卡',()=>confirm(u),true,25);
  else u.text('先点上方色票试色',x+w/2,881,23,ink,700,'center',w-6);
 }
}
