
function inspectSection(t,n,n2=0){
s.i=t?n*2+1:n;s.tilt=labs[s.i][1];if(t)s.mode='quiz';return n||t?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return s.mode==='quiz'?[1,Math.floor(s.i/2)]:[0,s.i];}
