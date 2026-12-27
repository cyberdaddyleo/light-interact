import {mountEdition} from '../studio/coat.js';
 const shelf=[[one,()=>mountEdition(JSON.parse(JSON.stringify(edition)),registry[one.key],original)]];
 import {prepare} from './pictures.js';
import {portable,view,remember,frame,mount} from './engine.js';
import {populate} from './gallery.js';
const $=s=>document.querySelector(s);
document.body.appendChild($('#shell').content.cloneNode(true));
const source=id=>document.getElementById(id).textContent;
const player=$('#player'),printer=$('#print'),screen=$('#game'),slot=$('#slot');
const transient={};
const base='flowerhouse-02/';
function read(k,fallback){
 if(k in transient)return transient[k];
 try{const t=localStorage.getItem(base+k);return t===null?fallback:JSON.parse(t);}catch{return fallback;}
}
function write(k,v){
 transient[k]=v;
 try{localStorage.setItem(base+k,JSON.stringify(v));}catch{}
}
let session,sound,art,font,best,meta,index,ticket=0,frameId=0,last=0,prior,tipId,usedID=null,active=false;
let muted=read('muted',false)===true,ress=null;
const FONTS='"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
function modal(el){
 if(el.hasAttribute('open'))return;
 if(typeof el.showModal==='function')el.showModal();
 else{el.setAttribute('open','');el.classList.add('legacy');}
}
function dismiss(el){
 if(!el.hasAttribute('open'))return;
 if(typeof el.close==='function')el.close();else el.removeAttribute('open');
}
function notify(t){
 const n=$('#notice');n.hidden=false;n.textContent=t;clearTimeout(tipId);
 tipId=setTimeout(()=>n.hidden=true,2650);
}
function speaker(ids){
 const clips={};let retired=false;
 function get(k){
  if(!clips[k]){
    const a=clips[k]=new Audio(source(ids[k]));
    a.loop=k==='bgm';a.volume=a.loop?edition.volume/100:edition.effects/100;
  }
  return clips[k];
 }
 function silent(){return retired||muted||!active||document.hidden||printer.hasAttribute('open');}
 function start(){
  if(silent())return;
  try{const a=get('bgm');if(a.paused)a.play()?.catch(()=>{});}catch{}
 }
 function stop(){
  for(const a of Object.values(clips))try{a.pause();}catch{}
 }
 function close(){
  retired=true;stop();
  for(const a of Object.values(clips))try{a.removeAttribute('src');a.load();}catch{}
 }
 return {start,stop,close,retry:start,effect(n){
   if(silent()||!ids[n])return;
   try{const a=get(n);a.currentTime=0;a.play()?.catch(()=>{});}catch{}
 }};
}
function setSpeaker(){
 const el=$('#mute');
 el.title=muted?'开启声音':'静音';el.setAttribute('aria-label',el.title);
 el.querySelector('use').setAttribute('href',muted?'#i-silent':'#i-loud');
}
async function typeface(m,seq){
 if(typeof FontFace==='undefined'||!document.fonts)return FONTS;
 try{
   const name='House_'+m.key;
   const face=await new FontFace(name,'url('+source(m.font)+')').load();
   if(ticket!==seq)return FONTS;
   document.fonts.add(face);ress=face;
   return name+','+FONTS;
 }catch{return FONTS;}
}
async function loadArt(m,seq){
 return prepare(m,(id,src)=>new Promise((resolve,reject)=>{
   const im=new Image();
   im.onload=()=>resolve(im);im.onerror=()=>reject(Error('无法读取图片 '+id));
   im.src=source(src);
 }),()=>ticket===seq,(count,total)=>{$('#wait').textContent='载入画面  '+Math.round(count/total*100)+'%';});
}
function resize(){
 if(!active)return;
 const r=slot.getBoundingClientRect();
 if(!r.width||!r.height)return;
 const v=view(r.width,r.height,window.devicePixelRatio||1);
 if(screen.width!==v.W)screen.width=v.W;
 if(screen.height!==v.H)screen.height=v.H;
 screen.style.width=v.w+'px';screen.style.height=v.h+'px';
 if(session){
   usedID=null;
   session.change(frame(screen,art,best,font));
 }
}
let mode='feed',card=false;
function labels(){
 if(!session)return;
 const isFeed=session.mode==='feed',now=session.card();
 if(mode!==session.mode){
   mode=session.mode;
   $('#mode').textContent=isFeed?'推荐流':'详情页';$('#switch span').textContent=isFeed?'进详情':'回推荐';
 }
 if(card!==now){
   card=now;$('#shoot span').textContent=card?'存图卡':'存画面';
   $('#shoot').dataset.card=card?'yes':'no';
   $('#shoot').title=card?'导出高清纪念卡':'导出当前画面';
 }
}
function tick(now){
 if(!session||!active||document.hidden||printer.hasAttribute('open'))return;
 session.paint(Math.min(.055,Math.max(0,(now-last)*.001)));last=now;labels();frameId=requestAnimationFrame(tick);
}
function pause(){
 cancelAnimationFrame(frameId);sound?.stop();session?.cancel();usedID=null;
}
function resume(){
 if(!active||document.hidden||printer.hasAttribute('open'))return;
 cancelAnimationFrame(frameId);sound?.start();last=performance.now();
 if(session)frameId=requestAnimationFrame(tick);
}
function release(){
 ticket++;pause();session?.close();sound?.close();if(ress)document.fonts.delete(ress);
 session=sound=art=font=best=ress=null;
}
function begin(){
 cancelAnimationFrame(frameId);session?.close();usedID=null;
 const pair=shelf[index][1]();
 best=remember(meta.key,read('best/'+meta.key,0),n=>write('best/'+meta.key,n));
 resize();
 session=mount(pair,sound,frame(screen,art,best,font));
 $('#loading').hidden=true;screen.style.visibility='visible';
 $('#again').disabled=$('#switch').disabled=$('#shoot').disabled=false;
 mode=null;card=null;labels();resume();
}
async function open(i){
 if(!active){prior=document.activeElement;document.body.style.overflow='hidden';active=true;}
 release();const seq=ticket;index=i;meta=shelf[i][0];modal(player);
 $('#close').focus({preventScroll:true});
 $('#game-name').textContent=meta.title;$('#wait').textContent='画面准备中…';
 $('#mode').textContent='推荐流';$('#notice').hidden=true;
 $('#loading').hidden=false;screen.style.visibility='hidden';
 $('#again').disabled=$('#switch').disabled=$('#shoot').disabled=true;
 sound=speaker(meta.audio);sound.start();setSpeaker();
 try{
   const [pictures,face]=await Promise.all([loadArt(meta,seq),typeface(meta,seq)]);
   if(ticket!==seq||!active)return;
   art=pictures;font=face;begin();
 }catch(error){
   if(ticket!==seq||!active)return;
   release();$('#wait').textContent='载入失败，点下方「重来」再试一次';
   $('#loading').hidden=false;$('#again').disabled=false;console.warn(error);
 }
}
function close(){
 if(!active)return;
 if(printer.hasAttribute('open'))hideImage();
 active=false;release();dismiss(player);
 screen.width=1;screen.height=1;
 document.body.style.overflow='';prior?.focus({preventScroll:true});
}
function expose(event){
 event.preventDefault();
 if(!session||!active)return;
 const type=event.type;
 if(type==='pointerdown'){
   if(usedID!==null||(event.pointerType==='mouse'&&event.button!==0))return;
   usedID=event.pointerId;try{screen.setPointerCapture(usedID);}catch{}
 }
 if(usedID!==event.pointerId)return;
 const r=screen.getBoundingClientRect();
 session.event(type,(event.clientX-r.left)*screen.width/r.width,(event.clientY-r.top)*screen.height/r.height,event);
 if(type==='pointerup'||type==='pointercancel'){usedID=null;labels();}
}
function exportImage(){
 if(!session)return;
 pause();
 try{
   const c=document.createElement('canvas'),card=session.print(c);
   const name=meta.title+(card?'-纪念卡':'-画面')+'.png',url=c.toDataURL('image/png');
   $('#shareimg').src=url;$('#savepng').href=url;$('#savepng').download=name;modal(printer);
 }catch{notify('当前设备未能生成图片，可使用系统截图');resume();}
}
function hideImage(){
 dismiss(printer);$('#shareimg').removeAttribute('src');$('#savepng').removeAttribute('href');resume();
}
function extract(){
 if(!active||!meta||single)return;
 try{
  const parts=portable(meta,id=>document.getElementById(id).outerHTML);
  const file=new Blob(parts,{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(file);
  const a=document.createElement('a');a.download=meta.title+'-离线试玩.html';a.href=url;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),90000);
  notify('已请求下载单款 HTML，内含图片和声音');
 }catch{notify('当前设备不支持下载，请使用电脑浏览器');}
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])screen.addEventListener(type,expose,{passive:false});
screen.addEventListener('lostpointercapture',e=>{if(e.pointerId===usedID){usedID=null;session?.cancel();}});
$('#close').onclick=close;$('#exitprint').onclick=hideImage;
player.oncancel=e=>{e.preventDefault();close();};
printer.oncancel=e=>{e.preventDefault();hideImage();};
player.onclick=e=>{if(e.target===player)close();};
printer.onclick=e=>{if(e.target===printer)hideImage();};
$('#again').onclick=()=>{if(!art){open(index);return;}session?.close();session=null;begin();};
$('#switch').onclick=()=>{if(session){usedID=null;session.show(session.mode==='feed'?'detail':'feed');labels();}};
$('#mute').onclick=()=>{muted=!muted;write('muted',muted);setSpeaker();if(muted)sound?.stop();else sound?.start();notify(muted?'声音已关':'声音已开');};
$('#shoot').onclick=exportImage;$('#extract').onclick=extract;
window.addEventListener('resize',resize);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(slot);
window.addEventListener('pagehide',pause);window.addEventListener('pageshow',resume);
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&active){
   e.preventDefault();
   if(printer.hasAttribute('open'))hideImage();else close();
 }
});
if(!single&&typeof draftBook!=='undefined'){
 $('#extract').hidden=true;
 draftBook.play=open;
}else if(single){
 const m=shelf[0][0];
 $('#solo-thumb').src=source(m.thumb);$('#solo-info').textContent=m.cat+'   /   '+m.chip+' · '+m.desc;
 $('#solo-name').textContent=m.title;$('#solo-lead').textContent=m.intro;
 $('#solo').hidden=false;$('#extract').hidden=true;$('#start').onclick=()=>open(0);open(0);
}else populate(shelf,open,source,read,write);
