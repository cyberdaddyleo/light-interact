
function inspectSection(t,n,n2=0){
if(!t){p=n;return 'feed';}quiz=n;pick=tasks[n][1];tab=2;return 'detail';
}
export {inspectSection as focus};

export function locate(){return tab===2?[1,quiz]:[0,p];}
