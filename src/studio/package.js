import {utf8,decode,zip,fileName,dataURL,jsonText,bytesOf,clone,textId,mime,unbase,b64} from './file.js';
import {subset} from './font.js';
export const env=()=>JSON.parse(textId('library-data'));
export const remote=()=>!!document.querySelector('meta[name="external-library"]');
export class Store{
 constructor(info=env(),virtual=null){this.info=info;this.virtual=virtual;this.external=!virtual&&remote();}
 async bytes(id){
  if(!id)throw Error('没有找到需要的素材');
  if(this.virtual)return this.virtual(id);
  if(!this.external)return unbase(textId(id));
  const r=await fetch('res/'+id);if(!r.ok)throw Error('读取素材失败，请重试或使用完整离线版');
  return new Uint8Array(await r.arrayBuffer());
 }
 url(id){
  if(!id)return '';
  return this.external?'res/'+id:'data:'+this.info.mime[id]+';base64,'+textId(id);
 }
 async font(m,ed){
  const f=await this.bytes(this.info.font);
  const letters=m.chars+JSON.stringify(ed)+' 0123456789，。·、？！（）【】“”';
  return subset(f,this.info.fontMap,letters);
 }
 async files(m,ed,media,type){
  const f={},src=type==='source',html=type==='html';
  const refs=src?m.files.src:m.files.pack;
  if(!html){
   await Promise.all(Object.entries(refs).map(async ([key,id])=>{f[key]=await this.bytes(id);}));
   if(src){
    if(this.info.usage)f['LICENSE']=this.info.usage;
    const index=decode.decode(f['index.html']);
    f['index.html']=index.replace(/<title>[^<]*<\/title>/,()=>'<title>'+ed.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</title>');
    f['main.js']=decode.decode(f['main.js']).replace(/const TITLE = .*?;(?=\n)/,()=> 'const TITLE = '+jsonText(ed.title)+';');
   }else{
    const conf=JSON.parse(decode.decode(f['project.config.json']));conf.projectname=ed.title;
    f['project.config.json']=JSON.stringify(conf,null,2)+'\n';
   }
   f['assets/edition.json']=JSON.stringify(ed,null,2)+'\n';
  }
  const files={...m.files.media,'assets/bgm.mp3':this.info.music[ed.bgm].id};
  const assets={};
  for(const [name,id] of Object.entries(m.images))if(media[name])assets[id]=media[name];
  if(media.mascot&&ed.sticker)assets['assets/mascot.png']=media.mascot;
  if(ed.sticker&&!media.mascot)throw Error('贴纸数据缺失，请移除后再试');
  await Promise.all(Object.entries(files).map(async ([name,id])=>{
   if(!assets[name])f[name]=await this.bytes(id);
  }));
  for(const [name,v] of Object.entries(assets))f[name]=bytesOf(v);
  f['fonts/NotoSansSC-Subset.ttf']=await this.font(m,ed);
  f['fonts/OFL-NotoSansSC.txt']=await this.bytes(this.info.license);
  return f;
 }
 async export(m,ed,media,type,thumb){
  const n=fileName(ed.title),f=await this.files(m,ed,media,type);
  if(type==='html'){
   const solo=await this.html(m,ed,f,thumb);
   return {blob:solo,name:n+'-离线试玩.html'};
  }
  if(!f['assets/edition.json'])throw Error('未写入新的作品数据');
  if(type==='pack')for(const key of ['game.js','game.json','detail/game.js','project.config.json'])if(!f[key])throw Error('缺少项目入口');
  const blob=await zip(f);
  if(type==='pack'&&blob.size>=50*1024*1024)throw Error('小站包需要小于 50 MB，请缩小替换的图片再试');
  return {blob,name:n+(type==='pack'?'-小站上传.zip':'-可编辑源码.zip')};
 }
 async html(m,ed,files,thumb){
  const block=(id,text,plain=false)=>'<script id="'+id+'"'+(plain?' type="text/plain"':'')+'>'+text+'<\/script>';
  const get=async id=>decode.decode(await this.bytes(id));
  const parts=[await get(this.info.singleHead)];
  if(this.info.usage)parts.push(block('project-license',this.info.usage.replaceAll('<','&lt;'),true));
  const meta={title:ed.title,intro:ed.intro,key:m.key,chip:m.chip,cat:m.cat,desc:m.desc,thumb:'pic',font:'ff',images:{},audio:{}};
  const write=(key,filename)=>{parts.push(block(key,dataURL(files[filename],mime(filename)),true));return key;};
  parts.push(block('ofl',decode.decode(files['fonts/OFL-NotoSansSC.txt']),true));
  parts.push(block('pic',thumb||dataURL(await this.bytes(m.thumb),'image/jpeg'),true));write('ff','fonts/NotoSansSC-Subset.ttf');
  for(const [name,p] of Object.entries(m.images))meta.images[name]=write('photo-'+name,p);
  if(ed.sticker)meta.images.mascot=write('mascot','assets/mascot.png');
  for(const p of Object.keys(m.effects).concat(['bgm']))meta.audio[p]=write('sound-'+p,'assets/'+p+'.mp3');
  const original={key:m.key,title:m.title,action:m.base.action};
  const init='const single=true,registry={},edition='+jsonText(ed)+',original='+jsonText(original)+',one='+jsonText(meta)+';';
  parts.push(block('setup',init),block('make',await get(m.play)),block('runtime',await get(this.info.singleRuntime)),'</body></html>');
  parts[0]=parts[0].replace('@@TITLE@@',()=>ed.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
  return new Blob(parts,{type:'text/html;charset=utf-8'});
 }
}
