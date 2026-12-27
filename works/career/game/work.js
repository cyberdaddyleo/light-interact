// 一次校外展览的六组二选一。四个方向各出场三次，每一对恰好相遇一次。
export const roles=edition.profile.roles;
export const tasks=edition.profile.tasks;
export function count(a){
 const s=[0,0,0,0];a.forEach(i=>s[i]++);return s;
}
export function top(s){
 return s.map((n,i)=>n===Math.max(...s)?i:-1).filter(i=>i>=0);
}
export function report(a,choice=-1){
 const scores=count(a),first=top(scores),main=first.includes(choice)?choice:first[0];
 const others=top(scores.map((n,i)=>i===main?-1:n));
 return {scores,main,first,others,second:others.map(i=>roles[i][1]).join('、')};
}
