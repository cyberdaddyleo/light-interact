// 按矩形地面净面积估算，厘米、百分数和分在公式里都使用整数。
export const styles=edition.profile.styles;
export const preset=()=>{const [length,width,loss,style]=edition.profile.room;return apply({length,width,loss},style);};
export function apply(p,k){
 const [,a,b,box,fen]=styles[k];return {...p,style:k,a,b,box,fen};
}
export function calculate(p){
 const area=p.length*p.width,unit=p.a*p.b;
 const exact=Math.ceil(area/unit),pieces=Math.ceil(area*(100+p.loss)/(unit*100));
 const boxes=Math.ceil(pieces/p.box),buy=boxes*p.box,total=p.fen*buy;
 return {area,unit,exact,pieces,boxes,buy,total,allowance:pieces-exact,extra:buy-pieces};
}
