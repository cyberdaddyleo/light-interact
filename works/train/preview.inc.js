
function inspectSection(t,n,n2=0){
id=t?'E'+n:Object.keys(nodes)[n];has=id==='give';return t||n?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return id[0]==='E'?[1,Number(id.slice(1))]:[0,Object.keys(nodes).indexOf(id)];}
