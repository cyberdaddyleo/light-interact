// 整数分计算。除不尽的至多几分钱按成员顺序依次分配，收、付恰好相等。
export const demo=edition.profile.demo;
export const people=edition.profile.people;
export function settle(cents){
 const n=cents.length,total=cents.reduce((a,b)=>a+b,0);
 const base=Math.floor(total/n),remainder=total%n;
 const shares=cents.map((_,i)=>base+Number(i<remainder));
 const delta=cents.map((v,i)=>v-shares[i]);
 const donors=[],recipients=[];
 delta.forEach((v,i)=>{if(v)(v>0?recipients:donors).push({id:i,left:Math.abs(v)});});
 donors.sort((a,b)=>b.left-a.left);
 recipients.sort((a,b)=>b.left-a.left);
 const pairs=[];
 let a=0,b=0;
 while(a<donors.length&&b<recipients.length){
  const d=donors[a],r=recipients[b];
  const amount=Math.min(d.left,r.left);
  pairs.push([d.id,r.id,amount]);
  d.left-=amount;r.left-=amount;
  if(!d.left)a++;if(!r.left)b++;
 }
 return {total,shares,delta,base,remainder,pairs};
}
export const amount=fen=>(fen/100).toFixed(2);
