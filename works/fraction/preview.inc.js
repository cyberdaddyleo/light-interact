
function inspectSection(t,n,n2=0){
s.i=t?n+6:n;s.selected=s.i?[]:[0,1];return s.i?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return [s.i<6?0:1,s.i%6];}
