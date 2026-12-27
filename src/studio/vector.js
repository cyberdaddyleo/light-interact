import identity from './identity.json';
import {frame,remember} from '../runtime/engine.js';
import {stage} from '../runtime/stage.js';
import {mountEdition} from './coat.js';
import {dataURL,clone,decode,b64} from './file.js';
const assert=(truth,m)=>{if(!truth)throw Error('无法绘制此图层 '+(m||''));};
const width=1080,height=1920;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const n=v=>{assert(Number.isFinite(v),String(v));return String(Math.round(v*100000)/100000);};
const zero=v=>('000'+v).slice(-3);
const idtag=a=>a.replace(/[^A-Za-z0-9_-]/g,'_');
function style(color,kind='fill'){
 if(!color)return ' '+kind+'="none"';
 let s=color.toLowerCase(),a=1;
 if(s.length===9&&s.startsWith("#")){a=parseInt(s.slice(-2),16)/255;s=s.slice(0,7);}
 if(s.length===5&&s[0]==='#'){a=parseInt(s.slice(-1),16)/15;s=s.slice(0,4);}
 return ' '+kind+'="'+s+'"'+(a===1?'':' '+kind+'-opacity="'+n(a)+'"');
}
const paint=(a,b,w)=>style(a)+(b?style(b,'stroke')+' stroke-width="'+n(w)+'"':'');
const rect=(x,y,w,h,r=0)=>'rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+n(Math.max(0,Math.min(w/2,h/2,r)))+'"';
const matrix=({a,b,c,d,e,f})=>'matrix('+[a,b,c,d,e,f].map(n).join(' ')+')';
function board(u,images,ed,pair){
 let slot=null,areaID=0;
 const record={
  layer(id,tag,mark,x,y,fn,args){
   slot={id,tag,mark,x,y,fn,ink:tag==='text'?args[4]:'',sheet:tag==='image'?[args[7]||0,args[8]||1,args[9]||1]:null};
  },area(id,x,y,w,h){areaID=id;}
 };
 const ref=u.ctx,resources=new Map(),defs=[],ops=[],areas=[],raw=[];
 let countLabel=0;
 function add(name,markup,op=1,extra=null){
   const transform=matrix(ref.getTransform()),a=ref.globalAlpha*op;
   if(a<=0)return;
   if(extra){
    const t=ref.getTransform();
    const {x,y,w,h}=extra;
    const pts=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]];
    const X=pts.map(p=>p[0]*t.a+p[1]*t.c+t.e),Y=pts.map(p=>p[0]*t.b+p[1]*t.d+t.f);
    extra.bounds=[Math.min(...X),Math.min(...Y),Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y)].map(v=>+n(v));
   }
   ops.push({name,markup,transform,a,extra,slot:extra?.asset==='mascot'?{id:'mascot',tag:'sticker',mark:ed.sticker?.name}:slot});
 }
 function text(s,x,y,color,weight,size,border=0,outline=null,shadow=0,shade=null){
   s=String(s);if(!s)return;
   const name='copy-'+zero(++countLabel);
   const sz=+ref.font.match(/([\d.]+)px/)[1],align=ref.textAlign;
   const anchor=align==='right'?'end':align==='center'?'middle':'start';
   const mt=ref.measureText(s);
   ref.save();ref.textBaseline='alphabetic';const asc=ref.measureText(s).fontBoundingBoxAscent;ref.restore();
   const offset=asc-mt.fontBoundingBoxAscent;
   const baseline=y+(Number.isFinite(offset)?offset:sz*.36);
   const stroke=(h,col,r)=>'<use xlink:href="#'+name+'" y="'+n(h)+'" fill="none"'+style(col,'stroke')+' stroke-width="'+n(r)+'"/>';
   let layers='';
   if(outline&&border){
    if(shadow)layers+=stroke(shadow,shade||outline,border);
    layers+=stroke(0,outline,border);
   }
   const inkWeight=0;
   if(inkWeight>0||size>23&&weight>=800)layers+=stroke(0,color,(size>23&&weight>=800?Math.max(.79,size*.039):0)+inkWeight*sz);
   const line='<text id="'+name+'" x="'+n(x)+'" y="'+n(baseline)+'" font-size="'+n(sz)+'" font-weight="'+(weight>=700?700:400)+'" text-anchor="'+anchor+'" xml:space="preserve">'+esc(s)+'</text>';
   add('文字 · '+s,'<g'+style(color)+'>'+layers+line+'</g>',1,
    {type:'text',value:s,ink:color.toLowerCase().slice(0,7),x:x-(align==='center'?.5:align==='right'?1:0)*mt.width,y:y-sz*.54,w:mt.width,h:sz*1.08});
 }
 function draw(id,sx,sy,sw,sh,x,y,w,h,angle,alpha,ax,ay){
  const im=images[id];
  if(!resources.has(id)){
    const data='@@'+id+'@@';
    resources.set(id,'<image id="asset-'+idtag(id)+'" width="'+im.width+'" height="'+im.height+'" preserveAspectRatio="none" xlink:href="'+data+'"/>');
  }
  const crop=sx||sy||sw!==im.width||sh!==im.height;
  const dx=w/sw,dy=h/sh;
  let m='<use xlink:href="#asset-'+idtag(id)+'" transform="translate('+n(x-sx*dx)+' '+n(y-sy*dy)+') scale('+n(dx)+' '+n(dy)+')"/>';
  if(crop){
    const ref='window-'+defs.length;
    defs.push('<clipPath id="'+ref+'"><'+rect(x,y,w,h)+'/></clipPath>');
    m='<g clip-path="url(#'+ref+')">'+m+'</g>';
  }
  if(angle)m='<g transform="rotate('+n(angle*180/Math.PI)+' '+n(ax)+' '+n(ay)+')">'+m+'</g>';
  add('图像 · '+id,m,alpha,{type:'image',asset:id,x,y,w,h,angle:+n(angle||0)});
 }
 function rawCommands(){
  return new Proxy(ref,{
   get(target,key){
    const p=target[key];
    if(typeof p!=='function')return p;
    return (...args)=>{
     if(key==='beginPath')raw.length=0;
     if(key==='moveTo'||key==='lineTo')raw.push((key==='moveTo'?'M':'L')+args.map(n).join(' '));
     if(key==='arc'){
      const [x,y,r,s,e]=args;
      raw.push('M'+n(x+r*Math.cos(s))+' '+n(y+r*Math.sin(s))+'A'+n(r)+' '+n(r)+' 0 0 1 '+n(x+r*Math.cos(e))+' '+n(y+r*Math.sin(e)));
     }
     if(key==='stroke'){
      assert(raw.length>0);
      add('辅助线','<path d="'+raw.join('')+'"'+paint(null,target.strokeStyle,target.lineWidth)+'/>');
     }
     return p.apply(target,args);
    };
   },set(target,key,v){target[key]=v;return true;}
  });
 }
 const mix={...u,ctx:rawCommands(),
  fill(color){u.fill(color);add('底色','<'+rect(u.left,u.top,u.right-u.left,u.bottom-u.top)+paint(color)+'/>');},
  hit(x,y,w,h,cb){u.hit(x,y,w,h,cb);const mat=ref.getTransform();areas.push({id:areaID,x,y,w,h,X:x*mat.a+mat.e,Y:y*mat.d+mat.f,W:w*mat.a,H:h*mat.d});},
  text(s,x,y,size,color,weight=500,align='center',maxWidth=460){u.text(...arguments);text(s,x,y,color,weight,0);},
  ink(s,x,y,size,fill,line,stroke=5,drop=0,maxWidth=458,weight=900,align='center',shade=null){
    u.ink(...arguments);text(s,x,y,fill,weight,size,stroke,line,drop,shade);
  },
  rect(x,y,w,h,r,f,s,sw=2){u.rect(...arguments);if(w>0&&h>0)add('圆角矩形','<'+rect(x,y,w,h,r)+paint(f,s,sw)+'/>');},
  circle(x,y,r,f,s,sw=2){u.circle(...arguments);if(r>0)add('圆形','<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'"'+paint(f,s,sw)+'/>');},
  ellipse(x,y,w,h,f,rot=0){u.ellipse(...arguments);if(w>0&&h>0)add('椭圆','<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(w)+'" ry="'+n(h)+'" transform="rotate('+n(rot*180/Math.PI)+' '+n(x)+' '+n(y)+')"'+paint(f)+'/>');},
  line(x,y,X,Y,s,sw=2){u.line(...arguments);add('线条','<path d="M'+[x,y].map(n).join(' ')+'L'+[X,Y].map(n).join(' ')+'"'+paint(null,s,sw)+'/>');},
  poly(v,f,s,sw=2){u.poly(...arguments);add('装饰图形','<polygon points="'+v.map(t=>t.map(n).join(',')).join(' ')+'"'+paint(f,s,sw)+'/>');},
  img(id,x,y,w,h=0,a=0,alpha=1,i=0,cols=1,rows=1){
    u.img(...arguments);
    const pic=images[id];if(!pic||alpha<=0||w<=0)return;
    const sw=pic.width/cols,sh=pic.height/rows;
    if(!h)h=w*sh/sw;draw(id,sw*(i%cols),sh*Math.floor(i/cols),sw,sh,x-w/2,y-h/2,w,h,a,alpha,x,y);
  },
  photo(id,x,y,w,h,fx=.5,fy=.5,i=0,cols=1,rows=1,zoom=1,alpha=1){
    u.photo(...arguments);
    const pic=images[id];if(!pic||alpha<=0||w<=0||h<=0)return;
    const a=pic.width/cols,b=pic.height/rows;
    const s=Math.max(w/a,h/b)*Math.max(1,zoom),ow=w/s,oh=h/s;
    const px=a*(i%cols)+(a-ow)*Math.max(0,Math.min(1,fx)),py=b*Math.floor(i/cols)+(b-oh)*Math.max(0,Math.min(1,fy));
    draw(id,px,py,ow,oh,x,y,w,h,0,alpha);
  }
 };
pair.feed(mix,record);
 const groups=[];
 for(const [j,o] of ops.entries()){
  const prev=groups[groups.length-1];
  const t=o.slot||{id:'raw'+j,tag:'raw',mark:o.name},matched=ed.layers[t.id];
  const label=t.tag==='shape'?'图形组 '+t.id.slice(1):o.name;
  const node='<g transform="'+o.transform+'"'+(o.a>=.9999?'':' opacity="'+n(o.a)+'"')+'>'+o.markup+'</g>';
  if(prev&&prev.id===t.id)prev.nodes.push(node);
  else groups.push({...t,name:label,nodes:[node],extra:o.extra,mod:matched&&(t.tag==='shape'||matched.original===t.mark)?matched:null});
 }
 const layer=(label,id,child,visible=true,alpha=1)=>'<g id="'+id+'" inkscape:groupmode="layer" inkscape:label="'+esc(label)+'"'+(visible?'':' display="none"')+(alpha===1?'':' opacity="'+n(alpha)+'"')+'><title>'+esc(label)+'</title>'+child+'</g>';
 function xml(figures,font,license){
  const guide=areas.map(o=>'<'+rect(o.X,o.Y,o.W,o.H,12)+' fill="#ffd854" fill-opacity="0.21" stroke="#003c3d" stroke-width="4" stroke-dasharray="11 5"/>').join('\n');
  const sorted=groups.map((g,j)=>layer(zero(j+1)+'  '+g.name,'layer-'+zero(j+1),g.nodes.join('\n'),!g.mod?.hidden,(g.mod?.alpha??100)/100)).join('\n');
  const pictures=[...resources.entries()].map(([key,v])=>v.replace('@@'+key+'@@',()=>figures[key]));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" font-family="Flowerhouse, Noto Sans SC, PingFang SC, Microsoft YaHei, sans-serif" stroke-linejoin="round" stroke-linecap="round">\n<title>'+esc(ed.title+' · 推荐流首屏')+'</title><desc>'+esc(identity.brand+identity.mark+identity.product)+'。图像内嵌，文字和形状可独立修改。最上方有一个默认隐藏的点击热区图层。</desc>\n<metadata>'+esc(license)+'</metadata>\n<defs>\n<style type="text/css">@font-face{font-family:Flowerhouse;src:url(data:font/ttf;base64,'+font+') format("truetype");font-style:normal;font-weight:normal;}</style>\n'+[...pictures,...defs].join('\n')+'\n</defs>\n'+sorted+'\n'+layer('点击热区 · 默认隐藏','hotspots',guide,false)+'\n</svg>\n';
 }
 return {groups,areas,assets:[...resources.keys()],xml};
}
export function sheet(m,ed,make,images,font,canvas,parse=true){
 canvas.width=width;canvas.height=height;
 const pair=mountEdition(clone(ed),make,m.base);
 const host=frame(canvas,images,remember(m.key),font);
 let data={};
 const scene=stage(u=>{if(parse)data=board(u,images,ed,pair);else pair.feed(u);},{retry(){},effect(){}});
 scene.mount(host);scene.update(0);scene.render(canvas.getContext('2d'));scene.unmount();
 return {...data,s:host.s,canvas};
}
export async function asSVG(store,m,ed,media,drawn){
 const figures={};
 await Promise.all(drawn.assets.map(async name=>{
  const id=m.refs[name];
  figures[name]=media[name]||dataURL(await store.bytes(id),store.info.mime[id]);
 }));
 const font=await store.font(m,ed);
 const license=decode.decode(await store.bytes(store.info.license));
 return new Blob([drawn.xml(figures,b64(font),license)],{type:'image/svg+xml;charset=utf-8'});
}