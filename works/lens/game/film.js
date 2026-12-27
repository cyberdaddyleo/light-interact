// 图集 A 到 E，每张图四格。按一次从清晨到入夜的散步来编排。
// 每条依次为时间、地点、两张图的全局编号、哪一侧是暖色或人群、照片短标题。
// 五个奇数镜头比较色温，五个偶数镜头比较人群与静物，交替摆放左右选项。
export const pairs=edition.profile.pairs;
export const rolls=edition.profile.rolls;
export const focus=[.565,.581,.453,.723,.474,.36,.799,.513,.578,.613,.468,.542,.445,.495,.668,.49,.451,.507,.51,.71];
export function photo(n,v){return pairs[n][v+2];}
export function report(a){
 const picks=a.map((v,i)=>photo(i,v));
 let warm=0,crowd=0;
 for(let k=0;k<a.length;k++)if(a[k]===pairs[k][4]){
  if(k%2)crowd++;else warm++;
 }
 const main=(warm<3?2:0)+(crowd<3?1:0);
 const value=rolls[main];
 return {warm,crowd,main,value,picks,accent:value[4]};
}
// 优先挑一张色调与整卷一致的照片当封面，用户仍可从所选的十张里改选。
export function recommend(a){
 const r=report(a);
 const order=[[8,0,2,4,6],[0,4,6,2,8],[8,6,0,4,2],[0,2,4,6,8]][r.main];
 return order.find(i=>(a[i]===pairs[i][4])===(r.warm>=3));
}
