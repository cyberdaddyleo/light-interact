import {assemble} from './rig.js';
import {buildView,photograph} from './draw.js';
const $=id=>document.getElementById(id);
const text=id=>$(id).textContent;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const files=JSON.parse(text('files')),rail=$('rail'),screen=$('view'),box=$('stage');
function raw(id){
 const data=text(id);if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data);
 const s=atob(data),v=new Uint8Array(s.length);
 for(let i=0;i<v.length;i++)v[i]=s.charCodeAt(i);return v;
}
const less=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const styleInfo=['查看原本的花纹、配件颜色和材质高光。','去掉固有色，观察耳廓、爪垫和雕刻的起伏。','用红、绿、蓝表示表面朝向，颜色随视角改变。'];
const camera={yaw:0,tilt:.11,zoom:1},buttons=[];
let renderer,model,large=false,current=-1,revision=0,time=0,playing=!less,turning=false,style=0;
let music=false,bgm,voice,shutter,msgid,dirty=true,last=0,request=0;
const touch=new Map();
const sound=(id,vol,loop=false)=>{
 const clip=new Audio(text(id));clip.volume=vol;clip.loop=loop;return clip;
};
function play(a,main=false){
 if(!music||!a||document.hidden)return;
 if(!main)a.currentTime=0;
 try{a.play()?.catch(()=>{if(main&&music&&!document.hidden){music=false;audioIcon();notice('请再次点击音乐按钮开启声音');}});}catch{}
}
function audioIcon(){$('sound').textContent=music?'音乐开':'音乐关';$('music').setAttribute('aria-pressed',String(music));}
$('music').onclick=()=>{
 music=!music;audioIcon();
 if(!bgm){bgm=sound('bgm',.225,true);voice=sound('voice',.46);shutter=sound('shutter',.52);}
 if(music)play(bgm,true);else for(const a of [bgm,voice,shutter])a.pause();
};
function notice(s){
 $('toast').textContent=s;$('toast').hidden=false;clearTimeout(msgid);
 msgid=setTimeout(()=>$('toast').hidden=true,3000);
}
function save(file,name){
 const a=document.createElement('a'),uri=URL.createObjectURL(file);
 a.href=uri;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(uri),60000);
}
function exportObject(){
 const f=files[current],b=new Blob([raw('glb-'+f.id)],{type:'model/gltf-binary'});
 save(b,f.file);notice('已生成 '+f.file+'，含 4 秒动作');
}
$('model').onclick=exportObject;
$('photo').onclick=()=>{
 if(!model)return;
 const f=files[current],who=revision;
 $('photo').disabled=true;play(shutter);
 try{
   model.pose(time);
   const c=photograph(model,camera,style),base=f.id+'-'+f.name+'-'+['原色','素模','法线'][style];
   c.toBlob(blob=>{
     if(who===revision)$('photo').disabled=false;
     if(!blob){notice('当前设备未能导出透明图');return;}
     save(blob,base+'.png');notice('已生成 1200 × 1200 透明 PNG');
   },'image/png');
 }catch{$('photo').disabled=false;notice('请在电脑浏览器中保存透明图');}
};
function controls(on){
 for(const id of ['play','home','plus','minus','orbit','time','photo'])$(id).disabled=!on;
 for(const b of document.querySelectorAll('[data-mat]'))b.disabled=!on;
}
function setStyle(n){
 style=n;
 for(const b of document.querySelectorAll('[data-mat]'))b.setAttribute('aria-pressed',String(+b.dataset.mat===n));
 $('guide').textContent=styleInfo[n];update();
}
for(const button of document.querySelectorAll('[data-mat]'))button.onclick=()=>setStyle(+button.dataset.mat);
function tickLabel(){
 $('time').value=Math.round(time*1000);
 $('value').textContent=time.toFixed(1)+' s';
}
function playState(value){
 playing=value;
 $('play').textContent=playing?'暂停':'播放';
 $('play').setAttribute('aria-label',playing?'暂停动画':'播放动画');
 update();
}
function orbit(value){
 turning=value;
 $('orbit').textContent=turning?'停止旋转':'自动旋转';
 $('orbit').setAttribute('aria-pressed',String(turning));update();
}
function reset(){
 camera.yaw=0;camera.tilt=large?.245:.092;camera.zoom=1;
 time=0;tickLabel();orbit(false);update();
}
function fit(value){
 camera.zoom=clamp(value,.66,1.95);update();
}
$('plus').onclick=()=>fit(camera.zoom*1.13);
$('minus').onclick=()=>fit(camera.zoom/1.13);
$('orbit').onclick=()=>orbit(!turning);
$('play').onclick=()=>playState(!playing);
$('home').onclick=()=>{reset();if(large)playState(false);};
$('time').oninput=()=>{time=+$('time').value/1000;playState(false);tickLabel();};
$('before').onclick=()=>choose((current+files.length-1)%files.length);
$('after').onclick=()=>choose((current+1)%files.length);
function update(){
 dirty=true;
 if(document.hidden||request||!model)return;
 request=requestAnimationFrame(loop);
}
function scene(){
 if(!model||!renderer)return;
 const w=box.clientWidth,h=box.clientHeight;
 if(!w||!h)return;
 const dpr=renderer.gpu?Math.min(2.25,Math.max(1,window.devicePixelRatio||1),1720/Math.max(w,h)):
 Math.min(1.65,Math.max(1.1,window.devicePixelRatio||1),940/Math.max(w,h));
 const W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));
 model.pose(time);
 const v=renderer.render(model,camera,W,H,style);
 const scale=v.scale/dpr;
 $('shadow').style.top=(h*.5+scale*model.center*v.up[1])+'px';
 $('shadow').style.width=scale*(large?4.1:2.43)+'px';
 $('shadow').style.height=(.23+Math.sin(camera.tilt)*(large?3.1:1.9))*scale+'px';
 $('shadow').style.opacity=camera.tilt<0?'0':'.92';
 $('cover').hidden=true;$('live').textContent=renderer.gpu?'实时三维':'三维 · 软件绘制';
}
function fail(){
 touch.clear();model=null;controls(false);$('cover').hidden=false;
 $('live').textContent='角色静帧';
 $('instruction').textContent='可下载 GLB 查看动画';
 notice('此设备暂时显示渲染图，仍可下载三维模型');
}
function loop(stamp){
 request=0;
 if(document.hidden||!model)return;
 const seconds=last?Math.max(0,(stamp-last)*.001):0;
 const step=renderer.gpu?1/45:large?1/20:1/28;
 if(seconds>=step||dirty){
   const delta=Math.min(.12,seconds);
   if(playing){time=(time+delta)%4;tickLabel();}
   if(turning)camera.yaw+=delta*.39;
   last=stamp;dirty=false;
   try{scene();}catch{fail();return;}
 }
 if(playing||turning)request=requestAnimationFrame(loop);else last=0;
}
function cancelFrame(){
 if(request)cancelAnimationFrame(request);request=0;last=0;
}
function wake(){
 if(document.hidden){cancelFrame();touch.clear();for(const clip of [bgm,voice,shutter])clip?.pause();}
 else{last=0;update();play(bgm,true);}
}
document.addEventListener('visibilitychange',wake);
window.addEventListener('pagehide',()=>{cancelFrame();for(const a of [bgm,voice,shutter])a?.pause();});
window.addEventListener('pageshow',wake);
window.addEventListener('resize',update);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(update).observe(box);
screen.addEventListener('refresh',update);
screen.addEventListener('wheel',e=>{
 if(!model||!e.deltaY)return;
 e.preventDefault();fit(camera.zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?14:1),-100,100)*.00172));
},{passive:false});
function distance(){
 const [a,b]=touch.values();return Math.hypot(a.x-b.x,a.y-b.y);
}
screen.addEventListener('pointerdown',e=>{
 if(!model||touch.size>=2||e.button!==0)return;
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{screen.setPointerCapture(e.pointerId);}catch{}
 orbit(false);if(large)playState(false);
});
screen.addEventListener('pointermove',e=>{
 const p=touch.get(e.pointerId);if(!p||!model)return;
 if(touch.size>1){
   const d=distance();p.x=e.clientX;p.y=e.clientY;
   if(d>3)fit(camera.zoom*distance()/d);
 }else{
   const ratio=4.8/Math.max(210,Math.min(box.clientWidth,box.clientHeight));
   camera.yaw-=(e.clientX-p.x)*ratio;
   camera.tilt=clamp(camera.tilt+(e.clientY-p.y)*ratio*.62,-.38,1.29);
   p.x=e.clientX;p.y=e.clientY;update();
 }
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(type,e=>touch.delete(e.pointerId));
screen.addEventListener('keydown',e=>{
 if(!model)return;
 const key=e.key;
 if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' ','+','=','-','Home'].includes(key))return;
 e.preventDefault();orbit(false);
 if(key===' ')playState(!playing);
 if(key==='Home')$('home').click();
 if(key==='+'||key==='=')$('plus').click();
 if(key==='-')$('minus').click();
 if(key==='ArrowLeft'||key==='ArrowRight')camera.yaw+=key==='ArrowLeft'?.187:-.187;
 if(key==='ArrowDown'||key==='ArrowUp')camera.tilt=clamp(camera.tilt+(key==='ArrowDown'?.12:-.12),-.38,1.29);
 update();
});
async function choose(i,hash=true){
 if(i===current&&model){reset();return;}
 cancelFrame();touch.clear();
 const f=files[i],seq=++revision;current=i;model=null;controls(false);
 if(hash&&location.hash!=='#'+f.id)location.hash=f.id;
 if(hash)play(voice);
 $('name').textContent=f.name;$('id').textContent=f.id+' / 13';$('role').textContent=f.role;
 $('line').textContent='“'+f.quote+'”';$('treasure').textContent=f.item;
 $('tag').textContent=f.label;$('garden').src=text('garden-'+f.garden);
 $('cover').src=f.picture;$('cover').hidden=false;
 $('live').textContent='准备模型';$('instruction').textContent='拖动旋转　·　滚轮缩放';
 $('triangles').textContent=f.triangles.toLocaleString('en-US');$('materials').textContent=f.materials;
 $('tracks').textContent=f.tracks;
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 const selected=buttons[i],r=rail.getBoundingClientRect(),s=selected.getBoundingClientRect();
 if(s.left<r.left||s.right>r.right)rail.scrollLeft+=s.left-r.left-(r.width-s.width)/2;
 try{
   if(!renderer)renderer=buildView(screen);
   const subject=await assemble(raw('glb-'+f.id).buffer,raw('ao-'+f.id));
   if(seq!==revision)return;
   model=subject;large=model.big;
   reset();playState(!less);controls(true);scene();
 }catch(error){if(seq===revision){console.warn('三维载入未完成',error);fail();}}
}
for(const [i,f] of files.entries()){
 const el=document.createElement('button'),img=document.createElement('img');
 img.src=f.picture;img.alt='';el.append(img,i===12?'花房转台':f.name);el.title=f.name;el.onclick=()=>choose(i);
 rail.appendChild(el);buttons.push(el);
}
const id=()=>{const n=files.findIndex(f=>f.id===location.hash.slice(1));return n<0?12:n;};
window.addEventListener('hashchange',()=>{if(id()!==current)choose(id(),false);});
choose(id(),false);

const apply=document.createElement('button');
apply.type='button';apply.className='primary';apply.textContent='用作首屏贴纸';apply.id='applymodel';apply.setAttribute('aria-label','用作首屏贴纸');
const ret=document.createElement('button');
ret.type='button';ret.className='secondary';ret.textContent='返回';
ret.onclick=()=>window.parent.postMessage({type:'flower-close'},'*');
document.querySelector('header .top').append(apply,ret);
apply.onclick=()=>{
 if(!model||!renderer||$('photo').disabled){notice('正在准备模型，请稍候');return;}
 apply.disabled=true;
 try{
  model.pose(time);
  const source=photograph(model,camera,style);
  const c=document.createElement('canvas');c.width=c.height=760;c.getContext('2d').drawImage(source,0,0,760,760);
  window.parent.postMessage({type:'flower-figure',name:files[current].name,number:current,data:c.toDataURL('image/png')},'*');
 }catch(e){notice('无法生成贴纸，请换一个角度再试');}
 finally{apply.disabled=false;}
};
window.addEventListener('keydown',e=>{if(e.key==='Escape')ret.click();});
