
function inspectSection(t,n,n2=0){
if(t){s.end=n;}else{Object.assign(s,{radar:true,route:'山脊',box:true,step:n});}return t||n?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return review>=0||s.end>=0?[1,Math.max(review,s.end)]:[0,s.step];}
