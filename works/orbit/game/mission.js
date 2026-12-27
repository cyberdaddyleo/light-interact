// 电量与光照是本故事的两种游戏资源。每次行动都返回独立的进度快照。
export function launch(){return {energy:edition.profile.resources[0],light:edition.profile.resources[1],radar:false,route:'',box:false,step:0,end:-1};}
export function rawAvailable(s){
 const pass=s.radar;
 switch(s.step){
 case 0:return [['扫描环形山',1,1],['直接发车',0,0]];
 case 1:return [['行驶在山脊',3,2],['穿过山谷',pass?1:4,pass?1:3]];
 case 2:return [['接人并转运岩芯',3,2],['只接队员上车',1,1]];
 case 3:return [['尝试自行返航',3,3],['呼叫货运舱',1,1]];
 default:return [['同步岩芯数据',1,1],['直接入舱',0,0]];
 }
}
export function proceed(s,k){
 if(s.end>=0)return s;
 const [,costE,costL]=available(s)[k];
 const leftE=s.energy-costE,leftL=s.light-costL;
 if(leftE<0||leftL<0)return {...s,end:5};
 const n={...s,energy:leftE,light:leftL,step:s.step+1};
 if(s.step===0)n.radar=k===0;
 if(s.step===1)n.route=k===0?'山脊':'山谷';
 if(s.step===2)n.box=k===0;
 if(s.step===3){
  if(k)n.end=n.box?3:4;
  else if(!n.box)n.end=2;
  else if(leftE===0||leftL===0)n.end=1;
 }
 if(s.step===4)n.end=k===0?0:1;
 return n;
}
export const outcomes=edition.profile.outcomes;
export function rawSection(s){
 if(s.end>=0)return outcomes[s.end];
 switch(s.step){
 case 0:return ['月面救援',0,['“北陆站，听得见吗？我是小岚。”','环形山下，地质车突然失去动力。','入夜前，接她和岩芯回家。']];
 case 1:return ['环形山岔路',2,[s.radar?'雷达标出一条近道，沿着暗谷走。':'没有雷达图，走山谷要绕开落石。','转运岩芯要用三格电、两格光。','自行返航还要三格电、三格光。']];
 case 2:return ['接到小岚',3,['你沿'+s.route+'赶到。小岚站在车边。','她指着那只箱子，“一整年的心血。”','自行返航要三格电、三格光。']];
 case 3:return ['返程窗口',4,[s.box?'岩芯已固定在后座。':'岩芯留在原地，标记已上传。',s.energy<3||s.light<3?'资源不足，强行启动将触发锁止。':'预检通过，可以开车回基地。','货运舱也能接应，车会留在原地。']];
 default:return ['最后的信号',1,['抵达基地前，卫星刚好升起。','还有一次发射数据的机会。','“要让地球听听这块石头吗？”']];
 }
}

export function section(s) {
 if(s.end>=0)return outcomes[s.end];
 const [title,lines]=edition.profile.script[s.step];
 const [,im,orig]=rawSection(s);
 const choices=lines.map((text,n)=>s.step===1&&n===0&&!s.radar||s.step===2&&n===0&&s.route==='山谷'||s.step===3&&((n===0&&!s.box)||(n===1&&(s.energy<3||s.light<3)))?orig[n]:text);
 return [title,im,choices];
}
export function available(s) {
 return rawAvailable(s).map((v,i)=>[edition.profile.script[s.step][i+2],v[1],v[2]]);
}
