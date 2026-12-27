// 4 列 × 5 行。空格记作 -1，允许借用外圈的一格。
export const W=4,H=5;
export const grid=i=>[i%W,Math.floor(i/W)];
export const first=[0,6,1,0,1,7,5,4,6,2,7,4,5,2,4,3,0,3,4,0];
export const levels=edition.profile.levels;
export const effects=['棋子留在原地','消除后向下落','消除后向左靠','消除后向上浮','消除后向右靠','左右交替靠拢','四向轮流移动'];
export function route(board,a,b){
  if(a===b||a<0||b<0||a>=W*H||b>=W*H||board[a]<0||board[a]!==board[b])return null;
  const A=grid(a),B=grid(b),[x,y]=A,[xx,yy]=B;
  let best=null,cost=Infinity;
  // 两拐以内的每条折线都可写成“横竖横”或“竖横竖”。穷举中间那一段所在的行或列。
  function consider(p,q) {
    const pts=[A,p,q,B].filter((v,i,all)=>!i||v[0]!==all[i-1][0]||v[1]!==all[i-1][1]);
    let d=pts.length*100;
    for(let i=1;i<pts.length;i++){
      const [sx,sy]=pts[i-1],[ex,ey]=pts[i];
      const dx=Math.sign(ex-sx),dy=Math.sign(ey-sy);
      if(dx&&dy)return;
      let X=sx,Y=sy;
      while(X!==ex||Y!==ey){
        X+=dx;Y+=dy;d++;
        if(X===xx&&Y===yy && i===pts.length-1 && X===ex&&Y===ey)break;
        if(X>=0&&X<W&&Y>=0&&Y<H&&board[X+Y*W]>=0)return;
      }
    }
    if(d<cost){cost=d;best=pts;}
  }
  for(let k=-1;k<=W;k++)consider([k,y],[k,yy]);
  for(let j=-1;j<=H;j++)consider([x,j],[xx,j]);
  return best;
}
export function move(board){
  let best,rank=1e6;
  for(let i=0;i<board.length;i++)if(board[i]>=0)
   for(let j=i+1;j<board.length;j++)if(board[i]===board[j]){
    const r=route(board,i,j);if(!r)continue;
    if(r.length<rank){best={a:i,b:j,path:r};rank=r.length;}
    if(rank===2)return best;
   }
  return best;
}
function mix(array){
 for(let i=array.length-1;i>0;i--){const r=Math.floor(Math.random()*(i+1));[array[r],array[i]]=[array[i],array[r]];}
 return array;
}
// 重排保留棋子种类和数量。随机重排仍无解时，让一对相同棋子相邻。
export function deal(board){
 const pool=board.filter(v=>v>=0),ids=board.map((v,i)=>v>=0?i:-1).filter(v=>v>=0);
 if(pool.length<2)return board.slice();
 for(let n=0;n<24;n++){
  mix(pool);const next=board.slice();ids.forEach((id,i)=>next[id]=pool[i]);
  if(move(next))return next;
 }
 const twin=pool.indexOf(pool[0],1);
 [pool[1],pool[twin]]=[pool[twin],pool[1]];
 return pool.concat(Array(W*H-pool.length).fill(-1));
}
export function fresh(n){
 if(n===0)return first.slice();
 const count=levels[n][2],ids=mix(Array.from({length:Math.min(12,8+n)},(_,i)=>i)),board=[];
 for(let j=0;j<10;j++){const v=ids[j%count];board.push(v,v);}
 return deal(board);
}
export function settle(board,mode,turn){
 const dir=mode===5?[2,4][turn%2]:mode===6?[1,2,3,4][turn%4]:mode;
 const out=Array(W*H).fill(-1),prev=Array(W*H).fill(-1);
 if(!dir)return {board:board.slice(),prev:board.map((_,i)=>i)};
 const vertical=dir%2===1,len=vertical?H:W,n=vertical?W:H,flip=dir===1||dir===4;
 for(let i=0;i<n;i++){
  let j=0;
  const offset=a=>vertical?i+W*(flip?len-1-a:a):(flip?len-1-a:a)+i*W;
  for(let k=0;k<len;k++){const a=offset(k);if(board[a]<0)continue;const next=offset(j++);out[next]=board[a];prev[next]=a;}
 }
 return {board:out,prev};
}
