// 六天里习惯影响耳朵、尾巴和翅膀，回应心愿另计。数量相同，优先看最近一次的选择。
export const wishes=edition.profile.wishes;
export const asks=edition.profile.asks;
export const reactions=edition.profile.reactions;
export const kinds=edition.profile.kinds;
export const actions=edition.profile.actions;
export function growth(log){
 const n=[0,0,0];let wish=0;
 log.forEach((v,i)=>{n[v]++;if(v===wishes[i])wish++;});
 let family=0;
 for(let i=log.length-1;i>=0;i--)if(n[log[i]]===Math.max(...n)){family=log[i];break;}
 if(log.length===6&&n.every(x=>x===2))family=3;
 const model=log.length<2?0:log.length===6?4+family:1+family;
 return {n,family,model,wish};
}
