
function inspectSection(t,n,n2=0){
for(let i=0;i<(t?pairs.length:n);i++)a.push((i%2?n%2:n>=2)?1-pairs[i][4]:pairs[i][4]);return t||n?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return canExport()?[1,report(a).main]:[0,a.length];}
