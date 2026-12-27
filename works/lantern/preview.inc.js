
function inspectSection(t,n,n2=0){
if(t){path=['start','E'+n];preview=true;}else{const k=Object.keys(chapter)[n];path=({start:[],book:['start','seam'],wind:['start','boat','tea'],call:['start','boat','tea','wind'],recall:['start','boat','tea','wind','call']})[k]||['start'];path=path.concat(k);}return t||n?'detail':'feed';
}
export {inspectSection as focus};

export function locate(){return end()?[1,num()]:[0,Object.keys(chapter).indexOf(here())];}
