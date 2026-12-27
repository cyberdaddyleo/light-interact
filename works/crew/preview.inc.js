
function inspectSection(t,n,n2=0){

 if(t===0){
  if(d.mode==='budget')return 'detail';
  S.selections=Array(n).fill(0);
  return n?'detail':'feed';
 }
 S.phase='result';
 if(d.mode==='duo'){
  S.first=Array(7).fill(0);
  S.selections=Array.from({length:7},(_,i)=>i<[0,2,5,7][n]?0:1);
 }else if(d.mode==='budget'){
  S.bids=Array.from({length:d.units},(_,i)=>n>2?i%2:n);
 }else{
  S.selections=Array.from({length:d.questions.length},(_,i)=>n===4?(i<6?(n2+1)%3:n2):n===3?i%3:n);
 }
 return 'detail';

}
export {inspectSection as focus};

export function locate(){return canExport()?[1,report().index]:[0,d.mode==='budget'?0:S.selections.length];}
