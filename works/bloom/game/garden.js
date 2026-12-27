// 每行是花园名、种植品种、步数、花束目标。棋局固定种子，允许重玩推演。
export const gardens=edition.profile.gardens;
const palette=[0,0,2,1,1,0,2,2,1,2,0,1,2,0,0,1];
export function create(n) {
 const row=gardens[n];
 const game={n,flowers:[],seed:1937+271*n,step:row[2],goal:row[3],total:0,bee:n>0?1:0,swarm:false,combo:0,largest:0,won:false,lost:false};
 game.flowers=n===0?palette.slice():Array.from({length:16},()=>sprout(game));
 preventDeadlock(game);
 return game;
}
function sprout(s){
 s.seed=(48271*s.seed)%2147483647;const options=gardens[s.n][1];
 return options[(s.seed>>>4)%options.length];
}
export function cluster(flowers,i){
 const r=[i];
 for(let j=0;j<r.length;j++){
  const a=r[j];
  for(const b of [a-4,a+4,a%4!==0?a-1:-1,a%4!==3?a+1:16]){
   if(b>=0&&b<16&&flowers[b]===flowers[i]&&!r.includes(b))r.push(b);
  }
 }
 return r;
}
export function largest(b){
 let res=[];
 for(let i=0;i<16;i++){const wave=cluster(b,i);if(wave.length>res.length)res=wave;}
 return res;
}
function preventDeadlock(s){
 if(largest(s.flowers).length<2){s.flowers[1]=s.flowers[0];return true;}
 return false;
}
export function pick(s,i){
 if(s.won||s.lost)return null;
 let wave=cluster(s.flowers,i),swarm=s.swarm;
 if(swarm)wave=s.flowers.map((v,j)=>v===s.flowers[i]?j:-1).filter(j=>j>=0);
 if(wave.length<2&&!swarm)return null;
 const backup=s.flowers.slice(),dist=Array(16).fill(0);
 if(swarm){s.swarm=false;s.bee--;}
 else if(wave.length>=4)s.bee=Math.min(3,s.bee+1);
 s.total+=wave.length;s.largest=Math.max(s.largest,wave.length);
 s.step--;s.combo=wave.length>=3?s.combo+1:0;
 for(let x=0;x<4;x++){
  let y=3;
  for(let j=3;j>=0;j--){
   const a=x+j*4;if(wave.includes(a))continue;
   s.flowers[x+y*4]=backup[a];dist[x+y*4]=y-j;y--;
  }
  const gap=y+1;
  for(;y>=0;y--){s.flowers[x+y*4]=sprout(s);dist[x+y*4]=gap;}
 }
 s.won=s.total>=s.goal;s.lost=!s.won&&s.step===0;
 return {wave,dist,backup,swarm,rescue:preventDeadlock(s)};
}
