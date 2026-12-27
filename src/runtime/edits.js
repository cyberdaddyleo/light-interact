// The exported file contains only fixed module text and JSON string literals.
// No text typed into a field is evaluated as code.
export function moduleSource(profile,layout){
 const values=layout.names.map(key=>JSON.stringify(profile[key],null,2));
 let text=layout.parts[0];
 values.forEach((val,i)=>{text+=val+layout.parts[i+1];});
 return text;
}
export function describe(key,o){
 const d=o.data;
 if(key==='lens')return ['10 组镜头 · 4 款底片','奇数题比较色温，偶数题比较人群与静物。请配合原图改照片标题。','照片文案'];
 if(key==='career')return ['6 组任务 · 4 个岗位','每两个岗位遇到一次。得票最高的岗位并列时，才会出现加试任务。','任务与选项'];
 if(d.mode==='duo')return ['两人各答 7 题','两人轮流答，第二轮会改选项顺序。两个人答题时看到的文案相同。','题目与选项'];
 if(d.mode==='color')return ['9 个场景 · 27 组色票','每组选择三个颜色，保留「暖色、冷色、中性」三个方向。新色票会印在结果卡上，小场景插画是原来的配色。','题目与色票'];
 if(d.mode==='budget')return [key==='time'?'8 个时段 · 3 种安排':'6 枚代币 · 3 种能力','比较每种选择得到的总量，最高值并列会触发第 4 种结果。图中小物保持原样。','分配项目'];
 return ['9 道情境题 · 3 个方向','三个选项分别对应'+d.axes.join('、')+'。显示顺序会变动，按对应方向计票。','题目与选项'];
}
export function isValid(profile){
 const key=profile.data?.kind||(profile.roles?'career':'lens');
 return [0,1].every(tab=>groupsOf(key,profile,tab).every(group=>group.fields.every(f=>!!f.arr[f.i].trim())));
}
export function groupsOf(key,o,tab){
 const out=[],d=o.data;
 function group(title,note=''){
   const fields=[];out.push({title,fields,note});
   return (label,arr,i,length,palette=false)=>fields.push({label,arr,i,length:Math.max(length,arr[i].length),palette});
 }
 if(key==='career'){
   if(!tab)o.tasks.forEach(([title,A,B],n)=>{
     const f=group('任务 '+(n+1),'每个选项分为上下两行，面板会保留原来的岗位插图。');
     f('情境',o.tasks[n],0,19);
     [A,B].forEach((v,i)=>{
       const role=(i?'B · ':'A · ')+o.roles[v[0]][1];f(role,v,1,8);f('下一行',v,2,8);
     });
   });else o.roles.forEach((r,n)=>{
     const f=group('岗位 '+(n+1)+'  /  '+r[1]);
     ['岗位名','标签','角色描述','尝试建议','加试任务','工作证短句'].forEach((t,i)=>f(t,r,i,[9,3,46,24,10,17][i]));
   });
 }else if(key==='lens'){
   if(!tab)o.pairs.forEach((row,n)=>{
    const f=group('镜头 '+(n+1)+'  /  '+row[0]);f('地点',row,1,9);f('照片 A',row,5,11);f('照片 B',row,6,11);
   });else o.rolls.forEach((r,n)=>{
    const f=group(['暖色与人群','暖色与静物','冷色与人群','冷色与静物'][n]);
    ['底片名','短句','描述','拍摄建议'].forEach((t,i)=>f(t,r,i,[7,20,42,23][i]));
   });
 }else if(tab){
   d.results.forEach((r,n)=>{
     const k=d.mode==='duo'?['0 题相同','1 至 2 题相同','3 至 6 题相同','7 题全同'][n]:n===3?'最高项并列':d.axes[n]+'占比最高';
     const f=group('结果 '+(n+1)+'  /  '+k);
     ['名称','短评','描述','建议'].forEach((t,i)=>f(t,r,i,[8,12,28,24][i]));
   });
   if(d.extra?.length){
     const f=group('补充短句','单项获胜且第二名明确时，可能会用第二名的短句替换建议。');
     d.extra.forEach((s,i)=>f(d.axes[i],d.extra,i,24));
   }
 }else if(d.mode==='budget'){
    const f=group(key==='time'?'周末安排':'竞拍选项','选项的数量和相应插画固定，可以调整小标题。');
    d.axes.forEach((v,i)=>f('选项 '+(i+1),d.axes,i,5));
 }else{
  d.questions.forEach((row,n)=>{
    const f=group('第 '+(n+1)+' 题');
    f('题目',row,0,18);
    if(d.mode==='duo')f('对照标签',d.axes,n,3);
    for(let j=0;j<3;j++)f(d.mode==='duo'?'选项 '+(j+1):d.axes[j],row,j+1,14,d.mode==='color');
  });
 }
 return out;
}
// 草稿只存可修改的文字和颜色，不接收脚本、路径、计分规则或其他字段。
function entries(key,p){
 return [0,1].flatMap(tab=>groupsOf(key,p,tab).flatMap(g=>g.fields));
}
export function asDraft(key,profile){
 return JSON.stringify({format:'flowerhouse-v1',key,values:entries(key,profile).map(f=>f.arr[f.i])},null,2);
}
export function fromDraft(source,defaults){
 if(typeof source!=='string'||source.length>65536)throw Error('请使用从本页保存的单款草稿');
 const d=JSON.parse(source),key=d?.key;
 if(d?.format!=='flowerhouse-v1'||typeof key!=='string'||!Object.prototype.hasOwnProperty.call(defaults,key)||!Array.isArray(d.values))throw Error('请选择花房改题室的 JSON 草稿');
 const profile=JSON.parse(JSON.stringify(defaults[key]));
 const fields=entries(key,profile);
 if(d.values.length!==fields.length)throw Error('草稿与此版本的题数不一致');
 fields.forEach((f,n)=>{
  const v=d.values[n];
  if(typeof v!=='string'||!v.trim()||v.length>f.length||/[\0-\x1f\x7f]/.test(v)||(f.palette&&!/^[A-F0-9]{6},[A-F0-9]{6},[A-F0-9]{6}$/.test(v)))throw Error('草稿中有空白、超长或格式不符的项目');
  f.arr[f.i]=v;
 });
 return {profile,key};
}
