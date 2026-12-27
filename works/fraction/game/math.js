// [顾客要的分子, 分母, 一张饼切几份]。通过交叉相乘判断相等，不比较小数近似值。
export const orders=edition.profile.orders;
export const choices=[2,3,4,5,6,8,10,12];
export function compare(pieces,a,b,n){return Math.sign(pieces*b-a*n);}
export function reduce(a,b){
 let x=a,y=b;while(y){const t=x%y;x=y;y=t;}
 return [a/x,b/x];
}
export function cutIndex(x,y,n){
 const t=Math.atan2(x,-y);
 return Math.min(n-1,Math.floor((t<0?t+Math.PI*2:t)/(Math.PI*2)*n));
}
