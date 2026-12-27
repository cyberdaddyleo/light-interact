import {assetLabel,gridOf} from '../studio/material-names.js';
const $=q=>document.querySelector(q),d=JSON.parse($('#manifest').textContent);
const compact = window.matchMedia('(max-width:720px)');
function searchHint(){ $('.query input').placeholder=compact.matches?'搜索素材':'搜作品、文件或角色'; }
searchHint();
compact.addEventListener?.('change',searchHint);
const h=(tag,attrs,...kids)=>{
 const node=document.createElement(tag);
 for(const [key,val] of Object.entries(attrs||{})){
  if(key==='class')node.className=val;
  else if(key.startsWith('aria'))node.setAttribute(key,val);
  else node[key]=val;
 }
 node.append(...kids.flat().filter(Boolean));return node;
};
let which=0,cat='',filter='';
const types=[['作品插图',30],['首屏与封面',30],['分镜与结果卡',18],['音乐与音效',35],['三维模型',29],['字库','']];
const shell=$('#items'),viewer=$('#viewer'),inside=$('#view');
const matches=(...txt)=>filter.split(/\s+/).every(t=>txt.join(' ').toLowerCase().includes(t));
const link=(label,path,strong=false)=>h('a',{href:path,download:path.split('/').pop(),class:strong?'primary':'plain'},label);
const button=(label,go,cls='plain')=>h('button',{class:cls,onclick:go},label);
const grid=(kids,cls='')=>h('section',{class:'grid '+cls},kids);
const summary=(a,b)=>h('div',{class:'summary'},h('h2',{},a),h('p',{},b));
const files=(...a)=>h('div',{class:'links'},a);
const panel=(title,...children)=>{
 $('#viewerTitle').textContent=title;inside.replaceChildren(...children);if(!viewer.open)viewer.showModal();viewer.scrollTop=0;
};
const close=()=>{viewer.close();inside.replaceChildren();};
$('#close').onclick=close;
viewer.oncancel=()=>inside.replaceChildren();
const zoom=(src,title,back)=>panel(title,h('img',{class:'focus',src,alt:title}),h('div',{class:'center'},back&&button('返回这款素材',back),link('保存原图',src,true)));
const card=(src,title,description,actions,number='',go)=>h('article',{class:'card'},
 h('button',{class:'art',title,onclick:go||(()=>zoom(src,title))},h('img',{src,loading:'lazy',alt:title}),number&&h('span',{class:'number'},number)),
 h('div',{class:'info'},h('b',{title},title),description&&h('small',{title:description},description)),actions);
const showGame=m=>{
 const rows=m.img.map(([id,path])=>{
  const [cols,rows]=gridOf(id),title=assetLabel(id),name=path.split('/').pop();
  return card(path,title,cols*rows>1?cols+' × '+rows+' 图集':id,files(link('保存图片',path)),null,()=>zoom(path,title+'  ·  '+name,()=>showGame(m)));
 });
 const featured=[link('封面 JPG',m.cover),link('设计稿 SVG',m.svg),m.story&&link(m.group===3?'分镜':'结果卡',m.story),link('配乐 MP3',m.audio)];
 panel(m.n+'　'+m.title,h('div',{class:'extra'},h('p',{},rows.length+' 张原图，名称对应工作台的换图菜单。'),files(...featured)),grid(rows,rows.length<4?'compactGrid n'+rows.length:''));
};
const sound=({path,title,desc})=>h('div',{class:'row'},h('span',{},h('strong',{},title),h('p',{},desc)),h('audio',{controls:true,preload:'none',src:path,onplay:e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause();}}),link('保存',path));
const toc=()=>{
 $('.chips').replaceChildren(...types.map(([name,count],i)=>h('button',{'aria-pressed':String(i===which),onclick:()=>{which=i;cat='';filter='';$('#query').value='';draw();}},name,count&&h('i',{},String(count)))));
 $('.tags').replaceChildren(...(which<2?['',...new Set(d.works.map(m=>m.cat))].map(key=>h('button',{'aria-pressed':String(key===cat),onclick:()=>{cat=key;draw();}},key||'全部')):[]));
};
const draw=()=>{
 document.querySelectorAll('audio').forEach(a=>a.pause());
 toc();shell.replaceChildren();
 let hits=0;
 if(which<3){
  const selected=d.works.filter(m=>(!cat||m.cat===cat)&&matches(m.n,m.title,m.cat,m.img.map(([id,path])=>id+path+assetLabel(id)).join(' ')));
  if(which===0){
   hits=selected.length;
   shell.append(grid(selected.map(m=>card(m.thumb,m.title,m.img.length+' 张素材',files(button('查看插图',()=>showGame(m)),link('设计稿',m.svg)),m.n,()=>showGame(m)))));
  }else if(which===1){
   hits=selected.length;shell.append(grid(selected.map(m=>card(m.cover,m.title,'',files(link('JPG',m.cover),link('SVG',m.svg)),m.n)),'covers'));
  }else for(const i of [3,4]){
   const list=selected.filter(m=>m.story&&m.group===i);
   if(list.length)shell.append(summary(i===3?'故事分镜':'测试结果卡',i===3?'点击缩略图查看完整分镜。':'并排查看同款测试的多种结果。'),grid(list.map(m=>card(m.thumb,m.title,'',files(link(i===3?'保存分镜':'保存结果卡对照',m.story)),m.n,()=>zoom(m.story,m.title)))));
   hits+=list.length;
  }
 }else if(which===3){
  for(const [rows,title,desc] of [[d.music,'循环配乐','作品中使用的 17 首配乐'],[d.sfx,'互动音效','点选、结算、动作和场景音效']]){
   const list=rows.filter(r=>matches(r.title,r.path,r.desc));hits+=list.length;
   if(list.length)shell.append(summary(title,desc),h('div',{class:'playlist'},list.map(sound)));
  }
 }else if(which===4){
  for(const [rows,title,desc] of [[d.glb,'带动作的 GLB','13 个模型均含 4 秒循环动画。可在工作台的三维手办馆中旋转查看。'],[d.blend,'Blender 工程','16 份源文件，含材质和场景。']]){
   const list=rows.filter(m=>matches(m.name,m.path,m.desc));hits+=list.length;
   if(list.length)shell.append(summary(title,desc),grid(list.map(m=>card(m.img,m.name,m.desc,files(link('透明图',m.img),link(m.type,m.path,true)))),'models'));
  }
 }else{
  hits=1;shell.append(h('div',{class:'fontDemo'},h('h3',{},'花房黑体　晴天 0123456789'),h('p',{},'基于 Noto Sans SC 制作的静态中文字体。工作台会为每个导出作品单独生成精简字库。原字库和随附的许可文本位于 06-字体 文件夹。'),
   files(link('花房黑体 TTF',d.font,true),link('原版 Noto Sans SC',d.original),link('查看 OFL 许可',d.license))));
 }
 if(!hits)shell.append(h('div',{class:'empty'},h('h3',{},'这一类里没有找到相关素材'),h('p',{},'换个词或切换素材类型试试。'),button('清空搜索',()=>{$('#query').value='';filter='';cat='';draw();})));
};
$('#query').oninput=e=>{filter=e.target.value.toLowerCase().trim();draw();};
draw();
