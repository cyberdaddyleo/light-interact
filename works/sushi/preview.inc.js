
function inspectSection(t,n,n2=0){
if(t===1){let j=n;while(j>=orders[s.day].length){j-=orders[s.day].length;s.day++;}s.i=j;}return t?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return s.stage==='shop'?[1,orders.slice(0,s.day).reduce((a,b)=>a+b.length,0)+s.i]:[0,0];}
