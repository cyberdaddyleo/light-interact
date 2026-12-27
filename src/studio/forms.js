import {groupsOf,describe,fromDraft} from '../runtime/edits.js';
import {clone,bytesOf,loadPic} from './file.js';
// Only these fields can enter a template. Paths are computed from the original template, never from a draft.
const labels={
 link:['关卡','猫咪','关卡设置','猫咪名片'],sushi:['菜单','订单','菜单与客人','每日订单'],bloom:['花田','挑战','花田玩法','花束目标'],pet:['心愿','形态','六天心愿','成长形态'],
 trip:['成员','垫款','旅行成员','垫付金额'],tile:['房间','砖型','房间尺寸','瓷砖规格'],recipe:['配方','用量','烘焙配方','原料用量'],wear:['单品','搭配','衣橱单品','穿搭方案'],
 light:['实验','问答','反光镜实验','随堂问答'],fraction:['入门','进阶','入门订单','进阶订单'],words:['单词','场景','单词与例句','故事场景'],moon:['月相','小测','月相笔记','观测小测'],
 train:['分镜','结局','分镜与选项','故事结局'],case:['证物','推理','现场与证物','推理与结局'],orbit:['航程','结局','航程与抉择','任务结局'],lantern:['剧情','结局','章节与选项','故事结局']
};
export const get=(root,path)=>path.reduce((v,k)=>v?.[k],root);
export const put=(root,path,v)=>{get(root,path.slice(0,-1))[path[path.length-1]]=v;};
const cache=new WeakMap();
const indexOpts=arr=>arr.map((tag,i)=>[i,tag]);
const num=(min,max,step=1,factor=1)=>({kind:'num',min,max,step,factor});
const opt=arr=>({kind:'select',options:arr});
const parts=['发型','上装','下装','配包'];
const pronouns=['A','B','C','D'];
const lengths=[18,16,15];
export function spec(m){
 if(cache.has(m))return cache.get(m);
 const k=m.key,o=m.base.profile;
 const paths=new Map(),tabs=[[],[]],base=[],lines=(f,r,n=23,start=0)=>r.slice(start).forEach((v,i)=>f('第 '+(i+1)+' 行',r,i+start,n));
 (function visit(val,p){
  if(val&&typeof val==='object'){
   paths.set(val,p);for(const id of Object.keys(val))visit(val[id],p.concat(id));
  }
 })(m.base,[]);
 function group(t,title,note='',extra={}){
  const fields=[],row={title,fields,note,...extra};
  (t===2?base:tabs[t]).push(row);
  return (label,arr,i,limit=18,plus={})=>{
   if(!paths.has(arr))throw Error(k+' 缺少字段 '+label);
   const value=arr[i];
   const s=typeof limit==='number'?{kind:'text',max:Math.max(limit,value.length)}:limit;
   const f={label,path:paths.get(arr).concat(String(i)),...s,...plus};fields.push(f);return f;
  };
 }
 const basic=group(2,'基础设置');
 basic('作品名称',m.base,'title',14);basic('推荐流按钮',m.base,'action',18);
 basic('作品简介',m.base,'intro',70,{long:true});
 let names=labels[k];
 if(m.group===4){
  const [summary,help,category]=describe(k,o);
  names=[k==='lens'?'镜头':k==='career'?'任务':o.data.mode==='budget'?'项目':'题目','结果',category,k==='career'?'岗位与建议':k==='lens'?'底片与建议':'结果卡片'];
  const d=o.data;
  if(d){
   if(!['time','power','color'].includes(k))basic('英文小标题',d,'english',18);
   basic('结果卡抬头',d,'cert',9);
   if(d.mode==='solo')basic('开场短句',d,'teaser',27);
   if(['solo','color'].includes(d.mode))d.axes.forEach((s,i)=>basic('方向 '+pronouns[i],d.axes,i,5));
  }
  for(let t=0;t<2;t++){
   groupsOf(k,o,t).forEach((g,n)=>{
    const f=group(t,g.title,g.note||(!t?help:'修改后可以直接查看这一类结果。正常试玩仍按玩家的回答计分。'),{summary});
    let a=0;
    g.fields.forEach(field=>{
     const q=!t&&d&&d.mode!=='budget'&&field.i>0&&field.arr===d.questions[n];
     const badge=q?pronouns[a++]:'';
     f(field.label,field.arr,field.i,field.palette?{kind:'swatches'}:field.length,{badge,axis:q&&d.mode!=='duo'?a-1:-1});
    });
   });
  }
 }else if(k==='link'){
  o.levels.forEach((r,n)=>{
   const f=group(0,'第 '+(n+1)+' 关',n?'配对以后，剩余的猫咪会按这里的规则移动。':'第一关的猫咪位置固定，方便新玩家学习。可以修改消除后的移动方式。');
   f('花园名',r,0,8);
   f('消除后',r,1,opt(indexOpts(['留在原地','向下落','向左靠','向上浮','向右靠','左右交替','四向轮流'])));
   if(n)f('猫咪种类',r,2,num(4,Math.min(10,8+n)));
  });
  o.profiles.forEach((r,i)=>{
   const f=group(1,'名片 '+(i+1),'通关后，玩家会收到这只猫咪的名片。',{pic:'pal'+i});
   f('猫咪名字',o.names,i,5);f('身份',r,0,8);f('故事',r,1,28);f('纪念物',r,2,8);
  });
 }else if(k==='sushi'){
  o.dishes.forEach((item,i)=>{
   const f=group(0,'菜品与客人 '+(i+1),'菜品和客人的编号对应同一组插图。售价以喵币计算。',{pic:'dish'+i});
   f('菜名',o.dishes,i,6);f('售价',o.price,i,num(1,99));f('客人名字',o.names,i,5);
  });
  o.orders.forEach((day,d)=>day.forEach(([who,food],i)=>{
   const f=group(1,'第 '+(d+1)+' 天 · 第 '+(i+1)+' 单','按左到右的顺序上菜。同一种寿司也可以出现多次。');
   f('客人',day[i],0,opt(indexOpts(o.names)),{opts:['names']});
   food.forEach((v,j)=>f('第 '+(j+1)+' 份',food,j,opt(indexOpts(o.dishes)),{opts:['dishes']}));
  }));
 }else if(k==='bloom'){
  o.gardens.forEach((r,i)=>{
   const f=group(0,'花田 '+(i+1),'选择一个花格，就能收起相连的同种花朵。第一关使用教学棋盘。',{pic:'f'+r[1][0]});
   f('花田名',r,0,8);
   const flowers=['雏菊','粉花','蓝花','铃兰','紫花','向日葵','白花'].map((n,i)=>[i,'花朵 '+(i+1)]);
   if(i)r[1].forEach((v,n)=>f('花种 '+(n+1),r[1],n,opt(flowers),{icons:'f'}));
   else f('可用步数',r,2,num(5,25));
   const g=group(1,'花田 '+(i+1),'每次至少收两朵，连成大片时能收得更多。改好后试一下难度。');
   g('可用步数',r,2,num(5,25));g('目标朵数',r,3,num(4,55));
  });
 }else if(k==='pet'){
  o.wishes.forEach((a,i)=>{
   const f=group(0,'第 '+(i+1)+' 天','同一个动作在六天里共用名字、心愿和反馈。');
   f('今日心愿',o.wishes,i,opt(indexOpts(o.actions)),{opts:['actions']});
   const n=i%3;
   f('动作 '+(n+1)+' 的名字',o.actions,n,4);f('想做什么',o.asks,n,16);f('满足后的回应',o.reactions,n,18);
  });
  o.kinds.forEach((r,i)=>{
   const f=group(1,'形态 '+(i+1),'前三种由次数最多的动作决定。三种动作各两次就会解锁第四种。',{pic:'p'+(4+i)});
   f('形态名',r,0,7);f('留言',r,1,27);f('获得条件说明',r,2,15);
  });
 }else if(k==='trip'){
  const f=group(0,'出行名单','选择几人同行，就会使用名单里前几位成员的账目。');
  f('同行人数',o,'size',num(2,6));o.people.forEach((s,i)=>f('成员 '+(i+1),o.people,i,5));
  const g=group(1,'示例账本','金额单位为元，支持两位小数。作品会自动计算相互应付的差额。');
  o.demo.forEach((v,i)=>g('成员 '+(i+1),o.demo,i,num(0,99999.99,.01,100),{alias:['people',i]}));
 }else if(k==='tile'){
  const f=group(0,'矩形地面','按整箱购买估算。每箱片数和每片单价可以在砖型中设置。');
  f('长（厘米）',o.room,0,num(20,5000));f('宽（厘米）',o.room,1,num(20,5000));f('预留损耗（%）',o.room,2,num(0,50));f('默认砖型',o.room,3,opt(indexOpts(o.styles.map(r=>r[0]))),{opts:['styles']});
  o.styles.forEach((r,i)=>{
   const f=group(1,'砖型 '+(i+1),'颜色用在砖型标记上。房间效果图可以在换图中替换。',{pic:'room'+i});
   f('名称',r,0,6);f('边长 A（厘米）',r,1,num(10,300));f('边长 B（厘米）',r,2,num(10,300));f('每箱片数',r,3,num(1,100));f('单片价（元）',r,4,num(.01,9999.99,.01,100));f('标记颜色',r,5,{kind:'color'});
  });
 }else if(k==='recipe'){
  o.pantry.forEach((r,i)=>{
   const f=group(0,'配方 '+(i+1),'用量以这里的标准出品数为基准。玩家可以按实际需要换算。');
   f('烘焙名称',r,0,9);f('英文名',r,1,26);f('标准出品数',r,2,num(1,96));f('单位',r,3,3);
   const g=group(1,'配方 '+(i+1),'所有重量按克填写，可精确到 0.1 克。');
   r[4].forEach((line,n)=>{g('原料 '+(n+1),line,0,8,{half:true});g('重量（克）',line,1,num(.1,10000,.1),{half:true});});
  });
 }else if(k==='wear'){
  o.pieces.forEach((r,i)=>{
   const f=group(0,parts[i],'色标对应衣橱中的单品。替换实物图请到换图。');
   r.forEach((s,j)=>{f('单品 '+(j+1),r,j,6,{half:true});f('色标 '+(j+1),o.colours[i],j,{kind:'color'},{half:true});});
  });
  o.wardrobe.forEach((r,i)=>{
   const f=group(1,'方案 '+(i+1),'为不同天气分别搭配，调整任意部件即可查看组合。');
   f('场景名',r,0,7);f('穿搭建议',o.advice,i,32);
   r[1].forEach((s,j)=>{f(o.conditions[j]+'搭配',r[1],j,{kind:'look'},{weather:j});f('搭配说明',r[2],j,29,{weather:j});});
  });
 }else if(k==='light'){
  o.labs.forEach((r,i)=>{
   const f=group(0,'实验 '+(i+1),'固定光源方位 '+r[0]+'°。镜面每次转 5°，光束就转 10°。');
   f('提示',r,3,22);f('初始镜面（度）',r,1,num(-25,25,5));f('目标镜面（度）',r,2,num(-25,25,5));
  });
  o.test.forEach((r,i)=>{
   const f=group(1,'小测 '+(i+1),'实验后出现，答对后继续。');const a=r.length-3;
   r.slice(0,a).forEach((v,j)=>f('题干 '+(j+1),r,j,22));
   r[a].forEach((s,j)=>f('选项 '+pronouns[j],r[a],j,9,{badge:pronouns[j]}));
   f('正确答案',r,a+1,opt(indexOpts(pronouns.slice(0,3))));f('解析',r,a+2,28);
  });
 }else if(k==='fraction'){
  o.orders.forEach((r,i)=>{
   const f=group(i<6?0:1,'订单 '+(i+1),'只提供能用整块披萨拼出的分数。可以选择不同分母，让玩家练习等值分数。');
   f('切法与分数',o.orders,i,{kind:'pizza'});
  });
 }else if(k==='words'){
  o.pictures.forEach((page,i)=>{
   const g=group(1,'场景 '+(i+1),'画面中标记的单词可以在单词页逐个调整。');
   g('地点',o.places,i,10);
   page.forEach((r,n)=>{
    const f=group(0,'场景 '+(i+1)+' · 单词 '+(n+1),'用三个下划线 ___ 标出例句中的填空。位置按插图的百分比计算。');
    f('单词',r,0,17);f('释义',r,1,9);f('英文例句',r,5,47);f('译文',r,6,24);
    ['横向位置','纵向位置','光圈半径'].forEach((s,q)=>f(s+'（%）',r,q+2,num(q===2?1:0,q===2?40:100,.1,.01)));
   });
  });
 }else if(k==='moon'){
  basic('开场月相',o,'first',opt(indexOpts(o.names)),{opts:['names']});
  o.names.forEach((s,i)=>{
   const f=group(0,'月相 '+(i+1),'按新月到残月排列。请核对月面明暗与说明。',{pic:'m'+4*i});
   f('月相名',o.names,i,6);lines(f,o.notes[i],23);
  });
  o.tasks.forEach((r,i)=>{
   const f=group(1,'小测 '+(i+1),'开始时先展示指定的月相，玩家可转动选择。');
   f('问题',r,2,24);f('开始时显示',r,1,opt(indexOpts(o.names)),{opts:['names']});f('正确月相',r,0,opt(indexOpts(o.names)),{opts:['names']});f('解析',r,3,30);
  });
 }else if(['train','lantern'].includes(k)){
  const tr=k==='train',script=tr?o.nodes:o.chapter;
  Object.entries(script).forEach(([id,r],i)=>{
   const dest=key=>key[0]==='E'?o.ends[+key.slice(1)][1]:script[key]?.[2]||'摇铃';
   const f=group(0,'分镜 '+(i+1)+' · '+r[2],tr?'选择会保留原有线索条件。开场标题跟随作品名。':'部分对白随线索变化。这里修改当前分镜的主要台词。');
   f('场景时间',r,1,11);if(i)f('分镜标题',r,2,13);
   if(tr)lines(f,r[3],21);else{f('旁白',r,3,40,{long:true});f('台词',r,4,23);}
   for(let j=tr?4:5;j<r.length;j++)if(id!=='call'||tr||j!==5)f('选项 '+pronouns[j-(tr?4:5)]+' → '+dest(r[j][1]),r[j],0,17);
  });
  o.ends.forEach((r,i)=>{
   const f=group(1,'结局 '+(i+1),'选项之间的原有路线保持不变。');
   f('结局名',r,1,11);
   if(tr)lines(f,r[2],21);else{f('旁白',r,2,42,{long:true});lines(f,r,21,3);}
  });
 }else if(k==='case'){
  lines(group(0,'开场','玩家从前三件证物开始调查。'),o.intro,22);
  o.evidence.forEach((r,i)=>{
   const f=group(0,(i<3?'物证 ':'口供 ')+(i%3+1),'六条线索指向三个问题，请让线索和推理答案相互对应。');
   f('标签',r,0,6);f('标题',r,1,12);lines(f,r[2],21);
  });
  o.questions.forEach((r,i)=>{
   const f=group(1,'推理 '+(i+1),'首个答错的问题决定前三种结局，全对进入第四种结局。');
   f('问题',r,0,21);f('提示',r,1,24);
   r[2].forEach((s,j)=>f('选项 '+pronouns[j],r[2],j,10,{badge:pronouns[j]}));
   f('正确答案',o.answers,i,opt(indexOpts(pronouns.slice(0,3))));
  });
  o.endings.forEach((r,i)=>{
   const f=group(1,'结局 '+(i+1),i===3?'三个问题全部答对。':'第 '+(i+1)+' 题是第一个答错的问题。');
   f('结局名',r,0,10);lines(f,r[2],22);
  });
 }else if(k==='orbit'){
  o.script.forEach((r,i)=>{
   const f=group(0,'阶段 '+(i+1),'航线、雷达和剩余资源会影响部分台词。修改资源后请完整试玩。');
   if(!i){f('初始电量',o.resources,0,num(6,12));f('初始日照',o.resources,1,num(6,12));}
   if(i)f('阶段标题',r,0,11);lines(f,r[1],21);f('行动 A',r,2,12);f('行动 B',r,3,12);
  });
  o.outcomes.forEach((r,i)=>{
   const f=group(1,'结局 '+(i+1),'这里可直接预览结局。玩家需要通过对应的航线解锁。');
   f('结局名',r,0,11);lines(f,r[2],22);
  });
 }
 const set={names,tabs,basic:base[0],all:[...base,...tabs[0],...tabs[1]]};cache.set(m,set);return set;
}
export const slices=[2,3,4,5,6,8,10,12];
export function fractions(n){
 const a=[];for(const b of slices)for(let i=1;i<b;i++)if(i*n%b===0)a.push([i,b]);
 return a.sort((a,b)=>(a[1]===n?0:1)-(b[1]===n?0:1)||a[1]-b[1]||a[0]-b[0]);
}
export const showNum=(value,field)=>Number((value/(field.factor||1)).toFixed(4));
export const saveNum=(v,field)=>Number((v*(field.factor||1)).toFixed(5));
export const color=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const clean=(s,n)=>typeof s==='string'&&s.length<=n&&!!s.trim()&&!/[\x00-\x1F\x7F]/.test(s);
function check(f,v){
 if(f.kind==='num'){
  if(!Number.isFinite(v))return false;const n=showNum(v,f),q=(n-f.min)/f.step;
  return n>=f.min&&n<=f.max&&Math.abs(Math.round(q)-q)<.0001&&saveNum(n,f)===v;
 }
 if(f.kind==='color')return color(v);
 if(f.kind==='swatches')return typeof v==='string'&&/^[a-f0-9]{6},[a-f0-9]{6},[a-f0-9]{6}$/i.test(v);
 if(f.kind==='select')return f.options.some(([n])=>n===v);
 if(f.kind==='pizza')return Array.isArray(v)&&v.length===3&&slices.includes(v[2])&&fractions(v[2]).some(([a,b])=>a===v[0]&&b===v[1]);
 if(f.kind==='look')return typeof v==='string'&&/^[0-4]{4}$/.test(v);
 return clean(v,f.max);
}
// The pet's wishes point to shared actions. Bind inputs (and the reset button) to that day's chosen action.
export function pageFields(m,ed,group){
 if(m.key!=='pet'||group.fields[0].path[1]!=='wishes')return group.fields;
 const n=get(ed,group.fields[0].path);
 return group.fields.map(f=>{
  if(f.path[1]==='wishes')return {...f,refresh:true};
  return {...f,path:['profile',f.path[1],String(n)],label:f.path[1]==='actions'?'动作 '+(n+1)+' 的名字':f.label};
 });
}
export function cleanEdition(m,ed,info,loose=false){
 if(ed?.key!==m.key||ed?.format!==m.base.format)throw Error('草稿和模板版本不匹配');
 const out=clone(m.base);
 for(const g of spec(m).all)for(const f of g.fields){
  let v=get(ed,f.path);
  if(loose&&f.kind==='text'&&typeof v==='string')v=v.replace(/[\x00-\x1F\x7F]/g,' ');
  if(!check(f,v)&&!(loose&&f.kind==='text'&&typeof v==='string'&&v.length<=f.max&&!v.trim()))throw Error('请检查「'+g.title+'」的「'+f.label+'」');
  put(out,f.path,v);
 }
 if(!loose&&m.key==='words'){
  const rows=out.profile.pictures.flat();
  for(const r of rows)if(!r[5].includes('___'))throw Error('请在「'+r[0]+'」的例句保留 ___ 空位');
  if(new Set(rows.map(r=>r[0].toLowerCase().trim())).size!==24)throw Error('有英文单词重复，请为每个标记使用不同的单词');
 }
 if(!loose&&m.key==='bloom'&&out.profile.gardens.some(r=>r[3]>r[2]*8))throw Error('目标偏高，请增加步数或降低目标朵数');
 if(!Array.isArray(ed.palette)||ed.palette.length!==out.palette.length||!ed.palette.every(color))throw Error('草稿主题颜色有误');
 out.palette=ed.palette.slice();
 if(typeof ed.bgm!=='string'||!Object.hasOwn(info.music,ed.bgm))throw Error('配乐不在本地曲库中');
 out.bgm=ed.bgm;
 const number=(v,a,b)=>{if(!Number.isFinite(v)||v<a||v>b)throw Error('草稿中有超出范围的数值');return v;};
 out.volume=number(ed.volume,0,100);out.effects=number(ed.effects,0,100);
 for(const [id,p] of Object.entries(ed.layers||{})){
  if(!/^[spt][1-9]\d{0,3}$/.test(id)||typeof p?.original!=='string'||p.original.length>280)throw Error('首屏图层标识无效');
  const a={x:number(p.x,-650,650),y:number(p.y,-1200,1200),zoom:number(p.zoom,10,350),alpha:number(p.alpha,0,100),hidden:p.hidden===true,original:p.original};
  if(id[0]==='t'){
   if(p.copy!=null){const s=loose&&typeof p.copy==='string'?p.copy.replace(/[\x00-\x1F\x7F]/g,' '):p.copy;if(!clean(s,160)&&!(loose&&typeof s==='string'&&s.length<=160&&!s.trim()))throw Error('首屏文字不能为空，隐藏文字请关闭图层可见性');a.copy=s;}
   if(p.ink!=null){if(!color(p.ink))throw Error('文字颜色无效');a.ink=p.ink;}
  }
  out.layers[id]=a;
 }
 for(const [id,p] of Object.entries(ed.hits||{})){
  if(!/^h[1-9]\d{0,3}$/.test(id))throw Error('热区编号无效');
  out.hits[id]={x:number(p.x,-650,650),y:number(p.y,-1200,1200)};
 }
 if(ed.sticker){
  const s=ed.sticker;
  out.sticker={name:clean(s.name,60)?s.name:'手办',x:number(s.x,-90,570),y:number(s.y,-90,1050),size:number(s.size,24,460),angle:number(s.angle,-180,180),alpha:number(s.alpha,0,100)};
 }
 out.logoFile=!!ed.logoFile;
 return out;
}
export function draftString(m,ed,media){
 return JSON.stringify({format:'huafang-studio/1',key:m.key,edition:ed,media},null,1);
}
export async function importDraft(s,info){
 if(typeof s!=='string'||s.length>90*1024*1024)throw Error('草稿太大，请使用单个草稿 JSON 文件');
 let d;try{d=JSON.parse(s);}catch{throw Error('没有识别到草稿，请选择从创作台保存的 JSON 文件');}
 const m=info.items.find(m=>m.key===d?.key);
 if(!m)throw Error('草稿中的作品不在这 30 款模板中');
 if(d.format==='flowerhouse-v1'&&m.group===4){
  const {profile}=fromDraft(s,{[m.key]:m.base.profile});
  const ed=clone(m.base);ed.profile=profile;return {m,ed:cleanEdition(m,ed,info),media:{}};
 }
 if(d.format!=='huafang-studio/1')throw Error('请导入轻互动工作台或改题室的 JSON 草稿');
 const ed=cleanEdition(m,d.edition,info,true),media={};
 for(const [key,uri] of Object.entries(d.media||{})){
  if(key!=='mascot'&&!Object.hasOwn(m.images,key))throw Error('草稿含未知图片');
  const png=key==='mascot'||m.images[key].endsWith('.png');
  const signature=png?'data:image/png;base64,iVBORw0KGgo':'data:image/jpeg;base64,/9j/';
  if(typeof uri!=='string'||!uri.startsWith(signature)||uri.length>20*1024*1024||!/^[A-Za-z0-9+/=]+$/.test(uri.slice(uri.indexOf(',')+1)))throw Error('草稿中的图片格式无效');
  const pic=await loadPic(uri);
  if(pic.width*pic.height>18000000||pic.width>6000||pic.height>6000)throw Error('草稿中的图片尺寸太大');
  media[key]=uri;
 }
 if(ed.sticker&&!media.mascot)throw Error('草稿里缺少手办贴纸');
 ed.logoFile=!!(media.logo||media.title);
 return {m,ed,media};
}