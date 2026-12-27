// 只使用当前会话的答案，不写入云端。选项位置每题轮换，计分用真实维度。
import {data as d} from './content.js';
export const paired=d.mode==='duo',color=d.mode==='color',budget=d.mode==='budget';
export const S={};
export function reset(){
 Object.assign(S,{first:[],selections:[],phase:'play',bids:[],undo:[],closed:false,inspect:0,step:0,since:-4,cover:false,just:-1});
}
reset();
export function permutation(i,second=false){
 const order=[[0,1,2],[2,0,1],[1,2,0],[2,1,0],[1,0,2],[0,2,1],[1,2,0],[2,0,1],[0,1,2]];
 const row=order[i%order.length];
 return second?[row[2],row[0],row[1]]:row;
}
export function select(i){
 if(S.phase!=='play'||i<0||i>2)return;
 S.selections.push(i);S.just=i;
 if(S.selections.length===d.questions.length){
  if(paired&&!S.first.length){S.first=S.selections.slice();S.selections=[];S.phase='handoff';}
  else S.phase='result';
 }
}
export function tally(values){
 const counts=[0,0,0];
 for(const i of values)counts[i]++;
 return counts;
}
export function bucket(counts,isBid=false){
 // 普通题至少领先两票才走单一结果。拍卖与周末只在第一名并列时判为混合。
 const top=Math.max(...counts),i=counts.indexOf(top);
 return counts.some((n,j)=>i!==j&&top-n<(isBid?1:2))?3:i;
}
export function pairLevel(n){return n===0?0:n<=3?1:n<7?2:3;}
export function makePalette(answers){
 // 取九道题中五个不同位置的色票，保留原始 RGB，方便复制到创作软件里。
 return [0,2,4,6,8].map((j,i)=>'#'+d.questions[j][1+answers[j]].split(',')[[0,1,1,2,2][i]]);
}
export function report(){
 const votes=budget?S.bids:S.selections;
 const counts=tally(votes);
 const same=paired?votes.map((n,i)=>S.first[i]===n):[];
 const hits=same.filter(Boolean).length;
 const index=paired?pairLevel(hits):bucket(counts,budget);
 const [name,title,desc,tip]=d.results[index];
 const code=(index+1)+'-'+counts.join('');
 let insight=tip;
 if(d.extra&&index!==3){
  const seconds=counts.map((n,j)=>index===j?-1:n),j=seconds.indexOf(Math.max(...seconds));
  if(counts[j]&&seconds.filter(n=>n===counts[j]).length===1)insight=d.extra[j];
 }
 return {index,name,title,desc,tip,insight,counts,code,same,hits,colors:color?makePalette(votes):[]};
}
