// 每个镜头都包含时间、插画编号、短句和两条去向。分支图可直接改写。
// E 开头的是结局。换镜头前保存决策快照，回溯时连线索状态一起恢复。
export const nodes=edition.profile.nodes;
export const ends=edition.profile.ends;
export function next(id,k,has){
 const key=nodes[id][4+k][1];
 if(key==='give'&&!has)return 'empty';
 if(key==='E4'&&!has)return 'E3';
 return key;
}
