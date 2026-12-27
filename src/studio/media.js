import {$,$$,h,btn,icon,combo,line,note,notify,tip,smallTitle,slider,pick,fail,closePop,pop,blank,mb,ask} from './uix.js';
import {pageHead} from './controls.js';
import {loadPic,fileName,download,bytesOf} from './file.js';
import {assetLabel,gridOf} from './material-names.js';
export {assetLabel,gridOf};
function drawWindow(ctx,im,box,fx,fy,zoom,fit,png){
 const {x,y,w,h}=box;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.clearRect(x,y,w,h);
 if(!png){ctx.fillStyle='#fff6e7';ctx.fillRect(x,y,w,h);}
 const s=(fit?Math.min:Math.max)(w/im.width,h/im.height)*zoom;
 const iw=im.width*s,ih=im.height*s;
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(im,x+(w-iw)*fx,y+(h-ih)*fy,iw,ih);ctx.restore();
}
export function region(im,cols,rows,idx=-1){
 if(idx<0)return {x:0,y:0,w:im.width,h:im.height};
 const i=idx%cols,j=Math.floor(idx/cols);
 const x=Math.round(i*im.width/cols),y=Math.round(j*im.height/rows);
 return {x,y,w:Math.round((i+1)*im.width/cols)-x,h:Math.round((j+1)*im.height/rows)-y};
}
export function applyImage(c,id,uri,frame=null){
 const stamp=id==='mascot';
 c.commit('replace:'+id,()=>{
  if(uri)c.media[id]=uri;else delete c.media[id];
  if(stamp&&!uri)c.ed.sticker=null;
  c.ed.logoFile=!!(c.media.logo||c.media.title);
 },'preview',true);
 c.panel(true);
}
export async function crop(c,id,frame,file){
 if(!file||!file.size)return;
 if(file.size>35*1024*1024)throw Error('请使用小于 35 MB 的图片');
 if(!/^image\/(png|jpe?g|webp|avif|gif)$/i.test(file.type))throw Error('请选择 PNG、JPG、WebP 或 AVIF 图片');
 const url=URL.createObjectURL(file);
 const small=h('canvas',{class:'cropCanvas'});
 const pic=await loadPic(url).finally(()=>URL.revokeObjectURL(url));
 if(!pic.width||!pic.height||pic.width*pic.height>60000000)throw Error('图片太大，建议先缩到 4096 像素以内');
 const im=await c.live.image(c.m,c.media,id),png=c.m.images[id].endsWith('.png');
 const [cols,rows]=gridOf(id),box=region(im,cols,rows,frame);
 const factor=Math.min(1,600/box.w,460/box.h);
 small.width=Math.max(1,Math.round(factor*box.w));small.height=Math.max(1,Math.round(factor*box.h));
 let x=.5,y=.5,z=1,fit=png&&cols===1;
 const preview=()=>drawWindow(small.getContext('2d'),pic,{x:0,y:0,w:small.width,h:small.height},x,y,z,fit,png);
 function apply(){
  try{
   const target=h('canvas',{width:im.width,height:im.height});
   const ctx=target.getContext('2d');if(frame>=0)ctx.drawImage(im,0,0);
   drawWindow(ctx,pic,box,x,y,z,fit,png);
   const src=target.toDataURL(png?'image/png':'image/jpeg',.94);
   if(src.length<100||src.length>20000000)throw Error('这张图没能保存，请换一张尺寸小一些的图片');
   if(src.length+Object.entries(c.media).reduce((n,[key,s])=>n+(key===id?0:s.length),0)>83*1024*1024)throw Error('替换图片已超过草稿上限，请先还原几张大图');
   closePop();applyImage(c,id,src,frame);notify('已换好「'+assetLabel(id)+'」');
  }catch(e){fail(e);}
 }
 const mode=combo([[0,'铺满并裁剪'],[1,'完整显示']],Number(fit),v=>{fit=!!v;preview();},'适配方式');
 pop('调整图片',h('div','cropper',h('div','cropBox',small),
  h('div','cropMode',note(assetLabel(id)+(frame>=0?' · 第 '+(frame+1)+' 格':'')+'  ·  '+box.w+' × '+box.h),mode),
  slider('缩放',100,100,320,1,v=>{z=v/100;preview();},'%'),
  h('div','two',slider('水平',50,0,100,1,v=>{x=v/100;preview();},'%'),slider('垂直',50,0,100,1,v=>{y=v/100;preview();},'%')),
  line(btn('取消','',closePop,'btn line'),btn('应用图片','check',apply,'btn green'))),'cropDialog');
 preview();
}
export function pickImage(c,id,frame=-1){
 pick('image/png,image/jpeg,image/webp,image/avif',f=>crop(c,id,frame,f));
}
function frameGrid(c,id,cols,rows){
 const keys=Array.from({length:rows*cols},(_,i)=>i);
 const content=h('div',{class:'frameGrid'});
 const featured=new Set();
 if(c.live.m===c.m&&c.live.images){
  const still=c.live.capture(c.ed,true);
  for(const g of still.groups)if(g.tag==='image'&&g.extra?.asset===id&&g.sheet&&!g.mod?.hidden)featured.add(g.sheet[0]);
 }
 for(const i of keys){
  const canvas=h('canvas',{width:250,height:174});
  const v=c.m.key==='recipe'?c.ed.profile.pantry[i][0]:c.m.key==='words'?c.ed.profile.places[i]:'第 '+(i+1)+' 格';
  content.append(h('button',{class:'tile','aria-label':'替换'+v,onclick:()=>pickImage(c,id,i)},canvas,featured.has(i)&&h('small','firstFrame','首屏'),h('span',{},v,icon('pen'))));
 }
 c.live.image(c.m,c.media,id).then(im=>{
  for(const [i,canvas] of $$('canvas',content).entries()){
   const {x,y,w,h}=region(im,cols,rows,i);
   canvas.height=Math.min(350,Math.round(250*h/w));canvas.getContext('2d').drawImage(im,x,y,w,h,0,0,canvas.width,canvas.height);
   canvas.style.aspectRatio=w+'/'+h;
  }
 }).catch(fail);
 return content;
}
export function mediaPanel(c){
 const ids=Object.keys(c.m.refs);
 const id=ids.includes(c.imageID)?c.imageID:ids[0];c.imageID=id;
 const [cols,rows]=gridOf(id),multiple=cols*rows>1,changed=!!c.media[id];
 const view=h('div','photoBox');
 const pic=h('img',{alt:assetLabel(id)});
 const dims=note(c.m.images[id].replace('assets/',''));
 pic.onload=()=>dims.textContent=pic.naturalWidth+' × '+pic.naturalHeight+'  ·  '+(c.m.images[id].endsWith('.png')?'PNG':'JPG');
 pic.src=c.pic(id);
 view.append(pic);
 const menu=ids.length>1?combo(ids.map(k=>[k,(c.media[k]?'✓  ':'')+assetLabel(k)+'  ·  '+k]),id,k=>{c.imageID=k;c.panel(true);},'选择要替换的素材'):null;
 const downloadPic=btn('存原图','save',async()=>{
  try{const f=c.m.images[id].split('/').pop();download(await c.store.bytes(c.m.refs[id]),f,c.store.info.mime[c.m.refs[id]]);}catch(e){fail(e);}
 },'plain');
 const rowsOut=[pageHead('替换图片',ids.length+' 张'),h('div','formBody',
  menu,
  multiple?tip('点击某一格可单独替换，也可以按 '+cols+' 列 × '+rows+' 行整张换图。'):view,
  multiple&&frameGrid(c,id,cols,rows),h('div','cropMode',dims,downloadPic),
  line(btn(multiple?'替换整张图':'选择图片','up',()=>pickImage(c,id),'btn green'),changed&&btn('恢复原图','retry',()=>applyImage(c,id,null),'btn line')),
  note('换图会同步到使用它的所有位置。请使用自己拍摄或有权使用的图片。'),
  ids.length>1&&smallTitle('本款图片'),
  ids.length>1&&h('div','artGrid',ids.map(k=>{
   const i=h('img',{alt:'',loading:'lazy',decoding:'async',src:c.pic(k)});
   return h('button',{class:'asset','aria-pressed':String(k===id),title:assetLabel(k),'aria-label':assetLabel(k),onclick:()=>{c.imageID=k;c.panel();}},i,h('span',{},(c.media[k]?'✓ ':'')+assetLabel(k)));
  }))
 )];
 return rowsOut;
}
export function modelsPanel(c){
 const stamp=c.ed.sticker;
 const open=()=>c.openBooth();
 const gallery=stamp?h('div','stampPreview',h('img',{src:c.media.mascot,alt:stamp.name})):h('div','cats',
  [4,0,2].map(n=>h('img',{alt:'',src:c.store.url(c.store.info.items[0].refs['pal'+n])})));
 const body=h('div','formBody',gallery,
  btn(stamp?'重新挑选手办':'打开三维手办馆','cube',open,'btn green full'));
 if(stamp){
  body.append(smallTitle(stamp.name+' · 首屏贴纸',btn('移除','trash',()=>applyImage(c,'mascot',null),'plain')),
   note('调整好姿势后会保存为透明贴纸。拖动画面中的贴纸，或用下面的滑杆微调。'));
  for(const [k,label,a,b,unit] of [['size','大小',24,460,''],['x','横向位置',-90,570,''],['y','纵向位置',-90,1050,''],['angle','旋转',-180,180,'°'],['alpha','不透明度',0,100,'%']]){
   body.append(slider(label,stamp[k],a,b,1,v=>c.commit('sticker.'+k,()=>stamp[k]=v,'sticker'),unit));
  }
 }else body.append(tip('旋转、缩放或暂停动作，点「用作首屏贴纸」就能把当前角度放进作品。'),smallTitle('13 个三维模型'),note('每个手办都可以单独保存透明 PNG 和带动画的 GLB 文件。作品中使用的是选定角度的静态贴纸。'));
 return [pageHead('三维手办','13 款'),body];
}
export function setupBooth(c){
 const shell=$('#booth');let frame=null,url='',seq=0;
 function close(){
  seq++;if(shell.open)shell.close();frame?.remove();frame=null;
  if(url)URL.revokeObjectURL(url);url='';
  window.dispatchEvent(new Event('studioModal'));
 }
 shell.oncancel=e=>{e.preventDefault();close();};$('#leaveModel').onclick=close;
 window.addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow||!shell.open)return;
  const data=e.data;
  if(data?.type==='flower-close'){close();return;}
  if(data?.type!=='flower-figure'||typeof data.data!=='string'||!data.data.startsWith('data:image/png;base64,iVBORw0KGgo')||data.data.length>7000000)return;
  close();c.addStamp(data);
 });
 return async function(){
  const token=++seq;$('#modelLoading').hidden=false;shell.showModal();window.dispatchEvent(new Event('studioModal'));
  try{
   const bytes=await c.store.bytes(c.store.info.models);
   if(seq!==token)return;
   frame=h('iframe',{title:'三维手办馆',allow:'fullscreen',style:{visibility:'hidden'}});
   const view=frame;
   frame.onload=()=>{
    if(seq!==token||!view.contentDocument?.querySelector('#view'))return;
    view.style.visibility='visible';$('#modelLoading').hidden=true;
   };
   shell.append(frame);
   const doc=frame.contentDocument;
   doc.open();doc.write(new TextDecoder().decode(bytes));doc.close();
   if(doc.querySelector('#view')){view.style.visibility='visible';$('#modelLoading').hidden=true;}
   else throw Error('手办馆没有打开，请重新打开完整离线文件');
  }catch(e){close();fail(e);}
 };
}
