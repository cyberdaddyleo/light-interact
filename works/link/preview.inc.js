
function inspectSection(t,n,n2=0){
s.level=n;s.board=fresh(n);if(t){show=n;s.page='profile';s.seen=12;}return n||t?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return s.page==='profile'?[1,show]:[0,s.level];}
