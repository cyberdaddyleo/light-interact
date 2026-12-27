import {$,$$,h,btn,icon,smallTitle,slider,line,tip,note,combo,notify,fail} from './uix.js';
import {pageHead,swatch,textField} from './controls.js';
import {assetLabel,gridOf,pickImage} from './media.js';
const base=g=>({x:0,y:0,zoom:100,alpha:100,hidden:false,original:g.mark});
const blank=()=>({x:0,y:0});
const pos=(box)=>{
 const [x,y,w,h]=box;return {left:x/10.8+'%',top:y/19.2+'%',width:w/10.8+'%',height:h/19.2+'%'};
};
function label(g){
 const n=Number(g.id.slice(1));
 if(g.tag==='text')return '文字 · '+(g.extra?.value||g.mark).slice(0,23);
 if(g.tag==='image')return '图片 · '+assetLabel(g.extra.asset)+(g.sheet?.[1]>1?'  第 '+(g.sheet[0]+1)+' 格':'');
 if(g.tag==='sticker')return '贴纸 · '+g.mark;
 return '图形组 '+n+'  ·  '+g.nodes.length+' 个形状';
}
function value(c,g){
 if(g.tag==='hot')return c.ed.hits[g.id]||blank();
 return g.mod||base(g);
}
function patch(c,g,prop,v){
 const id=g.id;
 c.commit('layer.'+id+'.'+prop,()=>{
  const mods=g.tag==='hot'?c.ed.hits:c.ed.layers;
  const d=mods[id]||value(c,g);
  d[prop]=v;mods[id]=d;g.mod=d;
 },'diagram');
}
const hiddenLabel=(s,b)=>b?'显示'+s:'隐藏'+s;
function activeGroup(c){
 const arr=groupList(c);
 let g=arr.find(v=>v.id===c.layerID);
 if(!g)g=arr.find(g=>g.tag==='text'&&g.mark===c.ed.title)||arr.find(g=>g.tag==='text'&&g.mark===c.ed.action)||arr.find(g=>g.tag==='text')||arr[0];
 if(g)c.layerID=g.id;
 return g;
}
function groupList(c){
 if(!c.drawn)return [];
 const areas=c.drawn.areas.map(a=>({...a,tag:'hot',extra:{bounds:[a.X,a.Y,a.W,a.H]},mark:a.id}));
 return c.hot?areas:c.drawn.groups.filter(g=>!['raw','sticker'].includes(g.tag));
}
export function designPanel(c){
 const header=pageHead('首屏设计','1080 × 1920');
 if(!c.drawn)return [header,note('正在读取首屏图层…')];
 const layers=groupList(c),g=activeGroup(c),num=c.drawn.groups.filter(g=>!['raw','sticker'].includes(g.tag)).length;
 const selectHot=x=>{c.hot=x;c.layerID=null;c.panel();updateBounds(c);};
 const switcher=h('nav','miniTabs',[false,true].map((x,i)=>{
  const b=btn(i?'点击热区 '+c.drawn.areas.length:'图层 '+num,i?'eye':'layers',()=>selectHot(x),'tabSelect');
  b.setAttribute('aria-pressed',String(c.hot===x));return b;
 }));
 const body=h('div','formBody designBody',switcher);
 if(!g)return [header,body,note('当前首屏没有单独的点击热区。')];
 const name=v=>c.hot?'热区 '+v.id.slice(1)+'  ·  '+Math.round(v.w)+' × '+Math.round(v.h):label(v);
 const opts=layers.map((v,i)=>[v.id,(v.mod?.hidden?'隐藏 · ':'')+String(i+1).padStart(2,'0')+'  '+name(v)]);
 if(!c.hot)opts.reverse();
 const chosen=combo(opts,g.id,id=>{c.layerID=id;c.panel(true);updateBounds(c);},'选择首屏图层');
 const d=value(c,g),head=h('div','links layerPick',chosen);
 if(!c.hot)head.append(btn('',d.hidden?'hide':'eye',()=>{patch(c,g,'hidden',!d.hidden);c.panel(true);},'btn line',hiddenLabel('图层',d.hidden)));
 body.append(head);
 if(g.tag==='text'){
  const fg=d.ink||g.extra?.ink||'#15392f',hex=fg.match(/^#[0-9a-f]{6}/i)?.[0]||'#173f34';
  body.append(textField('首屏文字',d.copy??g.mark,Math.max(36,g.mark.length),s=>patch(c,g,'copy',s)),
    h('div','cropMode',h('b',{},'字色'),swatch(hex,v=>patch(c,g,'ink',v),'文字颜色')));
 }else if(g.tag==='image'){
  const id=g.extra.asset;
  body.append(line(btn('替换这张图','photo',()=>pickImage(c,id,g.sheet?.[1]>1?g.sheet[0]:-1),'btn line'),btn('查看图片库','layers',()=>{c.imageID=id;c.jump(3);},'btn line')));
 }
 const controls=[['x','水平偏移',-650,650,''],['y','垂直偏移',-1200,1200,'']];
 if(!c.hot)controls.push(['zoom','缩放',10,350,'%'],['alpha','不透明度',0,100,'%']);
 body.append(h('div','two',controls.map(([id,name,min,max,unit])=>slider(name,d[id],min,max,1,v=>patch(c,g,id,v),unit))));
 body.append(line(btn(c.hot?'还原热区':'还原此层','retry',()=>{
  c.commit('layerReset.'+g.id,()=>{delete (c.hot?c.ed.hits:c.ed.layers)[g.id];},'diagram',true);snapshot(c);c.panel(true);
 },'btn line'),btn(c.hot?'查看图层':'查看热区','switch',()=>selectHot(!c.hot),'btn line')));
 body.append(tip(c.hot?'虚线框表示可点击位置。拖动框可对齐首屏按钮，完成后点「应用并试玩」检查。':'点画面选择文字或图片，拖动即可移位。图层只影响推荐流。移动按钮时请同步调整点击热区。'));
 body.append(line(btn('首屏 PNG','save',()=>c.emit('png'),'btn line'),btn('分层 SVG','save',()=>c.emit('svg'),'btn line')));
 return [header,body];
}
function updateBounds(c){
 const overlay=$('#mask');if(overlay.hidden||!c.drawn)return;
 const border=$('.bounds',overlay);if(!border)return;
 const selected=c.tab===6?c.drawn.groups.find(g=>g.id==='mascot'):activeGroup(c);
 const box=selected?.extra?.bounds;
 border.hidden=!box||!!selected.mod?.hidden;
 if(box)Object.assign(border.style,pos(box));
 const marks=$('.areas',overlay);
 marks.replaceChildren();
 if(c.hot&&c.tab===5)for(const a of c.drawn.areas){
  const el=h('span',{class:'hotRegion',style:pos([a.X,a.Y,a.W,a.H])},a.id.slice(1));marks.append(el);
 }
}
export function snapshot(c){
 if(!c.m||!c.live.images||c.live.m!==c.m||c.view!=='edit'||!(c.tab===5||c.tab===6&&c.ed.sticker))return;
 const overlay=$('#mask');let canvas=$('canvas',overlay);
 if(!canvas){canvas=h('canvas',{class:'frozen'});overlay.replaceChildren(canvas,h('div','areas'),h('span','bounds'));}
 c.drawn=c.live.capture(c.ed,true,canvas);
 // Recording gathers hidden layers too. The visible picture must use the exact same painter as the exported game.
 if(Object.values(c.ed.layers).some(l=>l.hidden||l.alpha!==100))c.live.capture(c.ed,false,canvas);
 overlay.hidden=false;updateBounds(c);
}
export function hideDiagram(c){
 const mask=$('#mask');mask.hidden=true;mask.replaceChildren();c.drawn=null;
}
export function initDrag(c){
 const mask=$('#mask');let drag=null;
 const contains=(x,y,box)=>box&&x>=box[0]&&x<=box[0]+box[2]&&y>=box[1]&&y<=box[1]+box[3];
 mask.onpointerdown=e=>{
  if(!c.drawn||drag||e.button!==0)return;
  const r=mask.getBoundingClientRect(),x=(e.clientX-r.left)*1080/r.width,y=(e.clientY-r.top)*1920/r.height;
  let item;
  if(c.tab===6){
   item=c.drawn.groups.find(g=>g.id==='mascot');
   if(!item||!contains(x,y,item.extra.bounds))return;
  }else{
   const hits=groupList(c).reverse().filter(g=>!g.mod?.hidden&&contains(x,y,g.extra?.bounds));
   item=hits.find(g=>g.tag==='text')||hits[0];
   if(!item){
    const sticky=c.drawn.groups.find(g=>g.id==='mascot');
    if(sticky&&contains(x,y,sticky.extra.bounds))c.jump(6);
    return;
   }
   c.layerID=item.id;c.panel();updateBounds(c);
  }
  const start=c.tab===6?c.ed.sticker:value(c,item);
  drag={item,initX:start.x,initY:start.y,x:e.clientX,y:e.clientY,pointer:e.pointerId,r,moved:false};
  try{mask.setPointerCapture(e.pointerId);}catch{}e.preventDefault();
 };
 mask.onpointermove=e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const f=drag;
  const x=e.clientX-f.x,y=e.clientY-f.y;
  if(!f.moved&&Math.hypot(x,y)<3)return;
  const sticker=f.item.id==='mascot',scale=1080/f.r.width/c.drawn.s;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,Math.round(x)));
  const dx=clamp(f.initX+x*scale,sticker?-90:-650,sticker?570:650),dy=clamp(f.initY+y*scale,sticker?-90:-1200,sticker?1050:1200);
  c.commit('drag.'+f.item.id,()=>{
   const g=f.item,map=g.tag==='hot'?c.ed.hits:c.ed.layers;
   const mod=sticker?c.ed.sticker:map[g.id]||value(c,g);
   mod.x=dx;mod.y=dy;
   if(!sticker)map[g.id]=mod;
  },'diagram',!f.moved);
  f.moved=true;
 };
 mask.onpointerup=mask.onpointercancel=mask.onlostpointercapture=e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  if(drag.moved){snapshot(c);c.panel(true);}
  drag=null;
 };
}
