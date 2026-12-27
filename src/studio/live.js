import {$,$$,icon,fail,notify,read,write,showing} from './uix.js';
import {stage} from '../runtime/stage.js';
import {frame,remember,mount} from '../runtime/engine.js';
import {prepare} from '../runtime/pictures.js';
import {clone,loadPic,fileName,download} from './file.js';
import {mountEdition} from './coat.js';
import {sheet} from './vector.js';
const FALLBACK='"PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif';
class Speaker{
 constructor(store,muted){
  this.store=store;this.clips={};this.muted=muted;
  this.retry=()=>this.start();
  this.effect=k=>{
   if(this.silent()||!this.ids[k]||!this.effects)return;
   const a=this.clip(k);try{a.currentTime=0;a.play()?.catch(()=>{});}catch{}
  };
 }
 sync(m,ed){
  const bgm=this.store.info.music[ed.bgm].id;
  if(!this.ids||this.m!==m||this.ids.bgm!==bgm){this.close();this.ids={...m.effects,bgm};this.m=m;}
  this.volume=ed.volume;this.effects=ed.effects;
  for(const [key,a] of Object.entries(this.clips))a.volume=(key==='bgm'?this.volume:this.effects)/100;
  if(!this.volume)this.clips.bgm?.pause();else this.start();
 }
 silent(){return this.muted||document.hidden||!this.ids||showing();}
 clip(k){
  if(!this.clips[k]){
   const a=new Audio(this.store.url(this.ids[k]));a.loop=k==='bgm';a.volume=(a.loop?this.volume:this.effects)/100;
   this.clips[k]=a;
  }
  return this.clips[k];
 }
 start(){
  if(this.silent()||!this.volume)return;
  try{const a=this.clip('bgm');if(a.paused)a.play()?.catch(()=>{});}catch{}
 }
 stop(){for(const a of Object.values(this.clips))try{a.pause();}catch{}}
 close(){
  this.stop();for(const a of Object.values(this.clips))try{a.removeAttribute('src');a.load();}catch{}
  this.clips={};this.ids=null;
 }
}
export class Live{
 constructor(store){
  this.store=store;this.generation=0;this.sound=new Speaker(store,read('silent',false)===true);
  this.lookup=new Map();this.screen=$('#game');this.slot=$('#slot');this.holder=$('#holder');
  this.syncMute();
  this.tick=this.tick.bind(this);
  this.font=FALLBACK;
  this.type=null;this.req=0;this.session=null;
  this.press=null;
  for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])this.screen.addEventListener(t,e=>this.pointer(e),{passive:false});
  this.screen.addEventListener('lostpointercapture',e=>{if(e.pointerId===this.press){this.press=null;this.session?.cancel();}});
  if(typeof ResizeObserver!=='undefined')this.observer=new ResizeObserver(()=>this.resize()),this.observer.observe(this.slot);
  window.addEventListener('resize',()=>this.resize(),{passive:true});
  document.addEventListener('visibilitychange',()=>this.resume());
  window.addEventListener('studioModal',()=>this.resume());
  $('#mute').onclick=()=>this.mute(!this.sound.muted);
 }
 mute(v){
  this.sound.muted=v;write('silent',v);
  if(v)this.sound.stop();else this.sound.start();
  this.syncMute();
 }
 syncMute(){
  const el=$('#mute');el.title=this.sound.muted?'开启声音':'静音';el.setAttribute('aria-label',el.title);
  el.replaceChildren(icon(this.sound.muted?'silent':'loud'));
 }
 typeface(){
  if(!this.type)this.type=(async()=>{
   try{
    const data=await this.store.bytes(this.store.info.font);
    const loaded=await new FontFace('Flowerhouse',data).load();
    document.fonts.add(loaded);this.font='Flowerhouse,'+FALLBACK;
   }catch{this.font=FALLBACK;}
   return this.font;
  })();
  return this.type;
 }
 source(m,media,id){return media[id]||this.store.url(m.refs[id]);}
 async image(m,media,id){
  const token=media[id]||m.refs[id];
  if(this.lookup.get(id)?.token===token)return this.lookup.get(id).data;
  const p=loadPic(this.source(m,media,id));this.lookup.set(id,{token,data:p});
  try{return await p;}catch(e){this.lookup.delete(id);throw e;}
 }
 async art(m,media,alive){
  const names={...m.images};if(media.mascot)names.mascot='mascot';
  return prepare({key:m.key,images:names},name=>this.image(m,media,name),alive,(n,total)=>{
   if(total>12&&alive())$('#loadingText').textContent='准备画面  '+Math.round(100*n/total)+'%';
  });
 }
 resize(){
  if(!this.m)return;
  const box=this.slot.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const h=Math.floor(Math.min(box.height,box.width*16/9)),w=Math.round(h*9/16);
  if(this.lastSize===w+':'+h)return;
  this.lastSize=w+':'+h;
  this.holder.style.width=w+'px';this.holder.style.height=h+'px';
  // Draw at an integral 9:16 ratio to match the first-screen artwork.
  const z=Math.max(47,Math.min(120,Math.round(h*Math.max(1.6,window.devicePixelRatio||1)/16)));
  if(this.screen.width!==z*9||this.screen.height!==z*16){
   this.screen.width=z*9;this.screen.height=z*16;
   this.press=null;
   if(this.session)this.session.change(frame(this.screen,this.images,this.best,this.font));
  }
 }
 labels(){
  if(!this.session)return;
  const feed=this.session.mode==='feed',card=this.session.card();
  if(this.wasFeed!==feed){
   this.wasFeed=feed;
   $('#feed').setAttribute('aria-pressed',String(feed));$('#detail').setAttribute('aria-pressed',String(!feed));
  }
  if(this.wasCard!==card){this.wasCard=card;$('#shot span').textContent=card?'存图卡':'存画面';$('#shot').title=card?'导出高清纪念卡':'保存当前画面';}
 }
 tick(ts){
  if(!this.session||document.hidden||showing())return;
  if(ts-this.last>=19){
   try{this.session.paint(Math.max(0,Math.min(.055,(ts-this.last)*.001)));this.labels();}
   catch(e){console.error(e);notify('当前画面未能更新，请点重来');return;}
   this.last=ts;
  }
  this.req=requestAnimationFrame(this.tick);
 }
 resume(){
  cancelAnimationFrame(this.req);
  if(!this.session||document.hidden||showing()){this.sound.stop();return;}
  this.sound.start();this.last=performance.now();this.req=requestAnimationFrame(this.tick);
 }
 pointer(e){
  e.preventDefault();
  if(!this.session||this.design)return;
  if(e.type==='pointerdown'){
   if(this.press!=null||e.button!==0)return;
   this.press=e.pointerId;try{this.screen.setPointerCapture(this.press);}catch{}
  }
  if(e.pointerId!==this.press)return;
  const b=this.screen.getBoundingClientRect();
  this.session.event(e.type,(e.clientX-b.x)*this.screen.width/b.width,(e.clientY-b.y)*this.screen.height/b.height,e);
  if(e.type==='pointerup'||e.type==='pointercancel'){this.press=null;this.labels();}
 }
 async open(m,ed,media,focus=null,design=false){
  const seq=++this.generation;
  const changed=this.m!==m||!this.session;
  if(this.m!==m){this.lookup.clear();this.images=null;this.lastSize='';}
  this.m=m;this.ed=ed;this.design=design;
  this.pause();this.wasFeed=this.wasCard=undefined;this.press=null;
  if(changed){$('#loading').hidden=false;$('#loadingText').textContent='准备画面…';}
  this.resize();this.sound.sync(m,ed);
  try{
   const [pictures]=await Promise.all([this.art(m,media,()=>seq===this.generation),this.typeface()]);
   if(seq!==this.generation)return false;
   this.images=pictures;
   this.best=remember(m.key);
   const make=obj=>{const mod=registry[m.key](obj);this.locate=mod.locate;return mod;};
   this.pair=mountEdition(clone(ed),make,m.base);
   const to=focus&&Array.isArray(focus)?this.pair.focus(...focus):focus;
   this.session=mount(this.pair,this.sound,frame(this.screen,pictures,this.best,this.font));
   if(to==='detail')this.session.show(to);
   this.labels();$('#loading').hidden=true;
   this.resume();return true;
  }catch(e){
   if(seq===this.generation){
    $('#loadingText').textContent='载入失败，点重来再试';$('#loading').hidden=false;this.sound.stop();console.error(e);throw e;
   }
   return false;
  }
 }
 show(which){
  if(!this.session)return;
  this.press=null;this.session.show(which);this.labels();this.sound.start();
 }
 capture(ed,parse=false,canvas=document.createElement('canvas')){
  if(!this.m||!this.images)throw Error('请等作品打开后再试');
  return sheet(this.m,ed,registry[this.m.key],this.images,this.font,canvas,parse);
 }
 shot(){
  if(!this.session)throw Error('请先打开作品');
  const c=document.createElement('canvas');const card=this.session.print(c);
  return {name:fileName(this.ed.title)+(card?'-纪念卡':'-画面')+'.png',src:c.toDataURL('image/png'),card};
 }
 pause(){cancelAnimationFrame(this.req);this.session?.close();this.session=null;}
 close(){this.generation++;this.pause();this.m=this.images=this.pair=this.ed=null;this.lookup.clear();this.sound.close();this.press=null;this.lastSize='';}
}
