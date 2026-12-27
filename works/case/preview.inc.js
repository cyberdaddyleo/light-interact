
function inspectSection(t,n,n2=0){
if(!t){if(!n)return 'feed';focus=n-1;page=focus>=3?1:0;seen=(1<<(focus+1))-1;}
 else if(n<3){page=2+n;answers=edition.profile.answers.slice(0,n);seen=63;}
 else{page=5;seen=63;answers=edition.profile.answers.slice();if(n<6)answers[n-3]=(answers[n-3]+1)%3;}
 return 'detail';
}
export {inspectSection as focus};

export function locate(){return page>=5?[1,3+resolve(answers)]:page>=2?[1,page-2]:[0,1+Math.max(focus,feedId)];}
