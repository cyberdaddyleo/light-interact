
function inspectSection(t,n,n2=0){
for(let i=0;i<(t?tasks.length:n);i++){
 const [,A,B]=tasks[i];a.push(t&&B[0]===n?B[0]:A[0]);}
 if(t){choice=n;phase='result';}return t||n?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return phase==='result'||phase==='card'?[1,report(a,choice).main]:[0,Math.min(5,a.length)];}
