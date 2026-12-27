import {about} from './about.js';
import {$,$$,h,btn,icon,line,note,notify,tip,mb,fail,pop,closePop,smallTitle} from './uix.js';
import {fileName,blobOf,download} from './file.js';
import {draftString,cleanEdition} from './forms.js';
import {asSVG} from './vector.js';
function poster(draw){
 const c=h('canvas',{width:450,height:800});c.getContext('2d').drawImage(draw,0,0,c.width,c.height);
 return c.toDataURL('image/jpeg',.88);
}
let busy=false,linkURL='',previous=null;
export const draftFile=(c)=>({name:fileName(c.ed.title)+'-创作草稿.json',blob:new Blob([draftString(c.m,c.ed,c.media)],{type:'application/json;charset=utf-8'})});
export async function generate(c,kind){
 if(kind==='draft')return draftFile(c);
 const {m,store}=c,media={...c.media},ed=cleanEdition(c.m,c.ed,c.store.info);
 if(['pack','source'].includes(kind))return store.export(m,ed,media,kind);
 const drawn=c.live.capture(ed,kind==='svg');
 const n=fileName(ed.title);
 if(kind==='html')return store.export(m,ed,media,kind,poster(drawn.canvas));
 if(kind==='svg')return {name:n+'-分层首屏.svg',blob:await asSVG(store,m,ed,media,drawn)};
 if(kind==='jpg')return {name:n+'-竖版封面.jpg',blob:await blobOf(drawn.canvas,'image/jpeg',.94)};
 return {name:n+'-首屏.png',blob:await blobOf(drawn.canvas)};
}
const types={
 pack:['zip','小站上传包','单款 ZIP，包含推荐流和详情页'],
 jpg:['photo','竖版封面','JPG · 1080 × 1920'],
 html:['try','离线试玩','单款 HTML，含图和声音'],
 draft:['disk','创作草稿','JSON，可回来接着改'],
 source:['code','可编辑源码','ZIP，供开发者继续开发'],
 png:['photo','首屏原图','高清 PNG'],
 svg:['layers','分层首屏','SVG，可在设计软件中编辑']
};
export async function emit(c,kind,fromExport=false){
 if(!c.m||busy)return;
 const box=fromExport?$('#outputResult'):null;
 const controls=box?$$('.downloadOption'):[],key=c.m.key;
 busy=true;
 if(box){
  for(const b of controls)b.disabled=true;
  box.hidden=false;box.classList.remove('isError');box.replaceChildren(h('span','spinner'),'正在生成「'+types[kind][1]+'」…');
 }else if(kind!=='draft')notify('正在生成'+types[kind][1]+'…',1500);
 try{
  if(kind!=='draft')await c.flushPreview();
  if(c.m?.key!==key)return;
  const {blob,name}=await generate(c,kind);
  if(!blob?.size)throw Error('导出未完成，请关闭窗口后重试');
  if(box&&box.isConnected){
   if(linkURL){const old=linkURL;setTimeout(()=>URL.revokeObjectURL(old),90000);}
   linkURL=URL.createObjectURL(blob);
   const save=h('a',{class:'plain',download:name,href:linkURL},icon('save'),'再次下载');
   const label=h('div','fileReady',h('b',{},name),h('small',{},mb(blob.size)+' · '+(kind==='pack'?'请直接上传这个 ZIP，无需解压':'已生成，浏览器未保存时可再次下载')));
   box.replaceChildren(icon('check'),label,save);
   save.click();
  }else{
   download(blob,name);
   notify(kind==='draft'?'已生成 JSON 草稿，可从作品库重新导入':'已生成 '+name+' · '+mb(blob.size),3400);
  }
 }catch(e){
  if(box&&box.isConnected){box.classList.add('isError');box.replaceChildren(icon('help'),e.message||'生成文件失败，请重试');}
  else fail(e);
 }finally{
  busy=false;controls.forEach(b=>b.disabled=false);
 }
}
export async function exportPanel(c){
 try{await c.flushPreview();}catch(e){fail(e);return;}
 if(!c.m)return;
 c.saveNow();
 const card=c.live.capture(c.ed,false).canvas;
 const item=k=>{
  const [glyph,title,info]=types[k];
  return h('button',{class:'downloadOption'+(k==='pack'?' mainDownload':''),'aria-label':'下载'+title,onclick:()=>emit(c,k,true)},
   h('span','fileGlyph',icon(glyph)),h('span','fileInfo',h('b',{},title),h('small',{},info)),icon('save'));
 };
 const ready=h('div',{id:'outputResult',role:'status',hidden:true});
 const lead=h('div','exportHeader',h('img',{src:poster(card),alt:'作品首屏'}),h('div','summary',h('b',{},c.ed.title||'未命名作品'),note(c.m.cat+'  ·  '+c.m.chip),h('span',{},c.ed.intro||'')));
 pop('导出作品',h('div','exportBody',lead,item('pack'),ready,
  note('请自行登录抖音小站，上传单款 ZIP，并在手机上预览。'),
  smallTitle('封面、试玩与工程文件'),h('div','fileOptions',['jpg','html','draft','source','png','svg'].map(item)),
  tip('想给朋友玩，发单款 HTML。想让对方继续改，发 JSON 草稿，并让对方在创作台里导入。')),'exports');
}
export async function shoot(c){
 try{
  if(c.timer||!c.live.session)await c.flushPreview();
  const p=c.live.shot();
  pop(p.card?'保存结果卡':'保存当前画面',h('div','saveShot',
   h('img',{src:p.src,alt:p.name}),line(note('手机可长按保存'),h('a',{class:'btn green',href:p.src,download:p.name},icon('save'),'保存 PNG'))),'capture');
 }catch(e){fail(e);}
}
export function help(){
 const steps=[
 ['spark','用 AI 做新作品','各分类第一款作品上方有「通用提示词」。换成你的主题，复制给能写代码的 AI，生成独立的 HTML。AI 生成的网页不能当作工作台草稿或小站上传包。'],
 ['try','试玩作品','点封面直接玩，顶部可以在推荐流和详情页之间切换。玩到任何一步，都可以点「改这款」。'],
 ['pen','编辑自己的版本','切换题号、关卡或结局可直接预览。打开「首屏设计」能拖动图层。点「应用并试玩」，从开头验证整条路线。'],
 ['folder','从改编示例开始','作品库里点「我的草稿」→「改编示例」，可用五份已经改过的作品练手。'],
 ['disk','记得留一份草稿','每款保留一份本机草稿。点「保存草稿」可下载含改动和替换图片的 JSON，换电脑时从「我的草稿」导入。'],
 ['zip','导出单款作品','上传选择「小站上传包」。离线分享选 HTML，继续开发选源码 ZIP。封面可单独保存。'],
 ['eye','自己上传与预览','用自己的账号上传单款 ZIP，在手机里检查文字、音量、热区和玩法。发布前确认素材使用权，话题可选 #抖音小站。']
 ];
 pop('工作台使用指南',h('div','manual',steps.map(([g,t,d])=>h('div','step',h('span','fileGlyph',icon(g)),h('div',{},h('b',{},t),note(d)))),
  tip('离线版只需解压一次，在电脑浏览器中打开 HTML。不要在压缩包预览、聊天软件或文档阅读器里运行。'),
  line(btn('关于工作台','about',about,'btn line'),btn('知道了','check',closePop,'btn green'))),'help');
}
