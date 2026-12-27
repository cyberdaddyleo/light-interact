
function inspectSection(t,n,n2=0){
if(t){log=n===3?[0,1,2,0,1,2]:Array(6).fill(n);stats=growth(log);}
 else{log=wishes.slice(0,n);stats=growth(log);}return n||t?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return log.length===6?[1,stats.family]:[0,log.length];}
