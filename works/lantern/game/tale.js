// 每个节点标注所用分镜和两种行动。以已经走过的节点决定对话与结局，回退会同步撤销线索。
export const chapter=edition.profile.chapter;
export const ends=edition.profile.ends;
export function clues(path){
 const has=k=>path.indexOf(k)>=0;
 return {tea:has('tea'),boat:has('boat'),tune:has('elder')||has('book')||has('recall'),seam:has('seam')};
}
export function info(path){
 const id=path[path.length-1],v=clues(path);
 if(id[0]==='E'||id==='ring')return null;
 const n=chapter[id].slice();
 if(id==='book'&&!v.seam)n[3]='师父在账册里夹了一对铃的拓样，一枚系玉，一枚素面。纸角写着一行字。';
 if(id==='tea'&&v.boat){
  n[3]='你说起那个不敢上岸的船夫。老妇人忙叫你把茶放回炉上，自己跑上石桥。';
  n[4]='“我不下去，他还以为我要罚他。”';
  n[5]=['陪她到桥头举灯','wind'];n[6]=['替阿渡写一封家书','E0'];
 }
 if(id==='boat'&&v.tea){
  n[3]='你说起渡口那两杯茶。船夫解下素面铃，手抖得厉害，船篙也落进了水里。';
  n[4]='“叫我一声，叫一声我就回去。”';
  n[5]=['把灯举给他看','wind'];n[6]=['回灯坊写下母亲的话','E0'];
 }
 if(id==='wind'){
  if(!v.boat)n[3]='大雾把渡口吞没了。茶摊的灯芯熄了，老妇人紧紧抓着你的手。';
  if(!v.tea)n[3]='船刚驶到桥下，风把篷灯吹灭了。船夫说，只看见桥头一点微光。';
 }
 if(id==='call'){
  n[5]=[v.tune?'照暗号摇铃，两短一长':'试着摇响铜铃','sound'];
  if(!v.boat)n[5]=['先把茶摊的事写给他','E0'];
  if(!v.tea)n[5]=['把船夫的话写给母亲','E0'];
 }
 return n;
}
export function advance(path,which){
 const node=info(path),v=clues(path);let key=node[5+which][1];
 if(key==='sound')key='ring';
 return path.concat(key);
}

// 短=0，长=1。每次敲三下。猜错仍可找到提示，重复尝试只保留最近的提示。
export function signal(path,code){
 const prev=path.slice(0,path.indexOf('ring'));
 if(code==='001')return path.concat('E3');
 return prev.includes('recall')?prev:prev.concat('recall');
}
