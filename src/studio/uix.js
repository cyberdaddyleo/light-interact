export const $=(s,root=document)=>root.querySelector(s);
export const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
export function h(tag,props,...kids){
 const e=document.createElement(tag);
 if(typeof props==='string')e.className=props;
 else for(const [name,v] of Object.entries(props||{})){
  if(v==null)continue;
  if(name==='class')e.className=v;
  else if(name==='style'){for(const [k,val] of Object.entries(v))if(k.startsWith('--'))e.style.setProperty(k,String(val));else e.style[k]=val;}
  else if(name==='data')Object.assign(e.dataset,v);
  else if(name.startsWith('aria-')||name==='role')e.setAttribute(name,v);
  else e[name]=v;
 }
 e.append(...kids.flat().filter(x=>x!==false&&x!=null));
 return e;
}
export function icon(id){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),u=document.createElementNS(ns,'use');
 s.setAttribute('class','ico');s.setAttribute('aria-hidden','true');u.setAttribute('href','#i-'+id);s.append(u);return s;
}
export const btn=(label,glyph,onclick,cls='btn line',title='')=>h('button',{type:'button',class:cls,title,'aria-label':title||label,onclick},glyph&&icon(glyph),label&&h('span',{},label));
export const tip=txt=>h('div','hint',icon('bulb'),h('span',{},txt));
export const note=txt=>h('p','muted',txt);
export const combo=(options,now,onchange,title='')=>{
 const select=h('select',{'aria-label':title},options.map(([key,name])=>h('option',{value:String(key),selected:key===now},name)));
 select.onchange=()=>onchange(options[select.selectedIndex][0]);return select;
};
export const line=(...kids)=>h('div','links',...kids);
export const smallTitle=(txt,extra)=>h('div','caption',h('b',{},txt),extra);
export function slider(label,val,min,max,step,update,unit='',autoUndo=''){
 const valLabel=h('output',{},val+unit);
 const set=v=>{v=Math.max(min,Math.min(max,+v));if(!Number.isFinite(v))return;valLabel.value=v+unit;r.value=v;update(v);};
 const r=h('input',{type:'range',min,max,step,value:val,'aria-label':label,oninput:e=>set(Number(r.value))});
 return h('div','slider',smallTitle(label,valLabel),h('div','axis',btn('','minus',()=>set(+r.value-step),'nudge',label+'减小'),r,btn('','plus',()=>set(+r.value+step),'nudge',label+'增大')));
}
export const blank=(msg='正在准备…')=>h('div','pending',h('span','spinner'),msg);
export function pick(accept,fn,multiple=false){
 const input=h('input',{type:'file',hidden:true,accept,multiple});
 input.onchange=()=>{const f=input.files;if(f?.length)Promise.resolve(fn(multiple?Array.from(f):f[0])).catch(fail);input.remove();};
 input.oncancel=()=>input.remove();document.body.append(input);input.click();
}
const modal=$('#pop'),content=$('#popContent');
let onDone,tipId,hide;
export function showing(){return modal.open||$('#booth').open;}
export function notify(text,delay=3000){
 const el=modal.open?$('#popAlert'):$('#toast');
 clearTimeout(tipId);if(hide)hide.hidden=true;
 el.hidden=false;el.textContent=text;hide=el;tipId=setTimeout(()=>el.hidden=true,delay);
}
export const fail=e=>notify(e?.message||'操作未完成，请重试',5600);
export function closePop(){
 if(!modal.open)return;
 modal.close();content.replaceChildren();$('#popAlert').hidden=true;
 const fn=onDone;onDone=null;fn?.();
 window.dispatchEvent(new Event('studioModal'));
}
export function pop(title,body,cls='',done){
 if(modal.open)closePop();
 modal.className=cls;$('#popTitle').textContent=title;
 content.replaceChildren(body);onDone=done;
 modal.showModal();window.dispatchEvent(new Event('studioModal'));
}
export function ask(title,desc,button,yes,danger=false,alternative){
 const actions=line(btn('取消','',closePop,'btn line'));
 if(alternative)actions.append(btn(alternative.name,'',()=>{closePop();alternative.go();},'btn line'));
 actions.append(btn(button,'',()=>{closePop();Promise.resolve(yes()).catch(fail);},'btn '+(danger?'danger':'green')));
 pop(title,h('div','confirm',h('p',{},desc),actions),'question');
}
$('#popX').onclick=closePop;
modal.oncancel=e=>{e.preventDefault();closePop();};
modal.addEventListener('click',e=>{if(e.target===modal&&(e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))closePop();});
const temp={};
export function read(k,fallback=null){try{return JSON.parse(localStorage.getItem('huafang:v3:'+k))??temp[k]??fallback;}catch{return temp[k]??fallback;}}
export function write(k,v){temp[k]=v;try{localStorage.setItem('huafang:v3:'+k,JSON.stringify(v));}catch{}}
export const mb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
export class Drafts{
 constructor(){
  this.cache=new Map();this.db=null;this.store='works';
  this.ready=new Promise(resolve=>{
   try{
    const req=indexedDB.open('huafang-studio-1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore(this.store,{keyPath:'key'});
    req.onerror=req.onblocked=()=>resolve();
    req.onsuccess=()=>{
     try{
      this.db=req.result;
      const r=this.db.transaction(this.store,'readonly').objectStore(this.store).getAll();
      r.onsuccess=()=>{for(const row of r.result)if(!this.cache.has(row.key))this.cache.set(row.key,row);resolve();};
      r.onerror=()=>{this.db=null;resolve();};
     }catch{this.db=null;resolve();}
    };
   }catch{resolve();}
  });
 }
 async save(key,item){
  await this.ready;
  if(item)this.cache.set(key,item);else this.cache.delete(key);
  if(!this.db)return false;
  return new Promise(resolve=>{
   try{
    const tx=this.db.transaction(this.store,'readwrite'),bucket=tx.objectStore(this.store);
    tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false);
    if(item)bucket.put(item);else bucket.delete(key);
   }catch{resolve(false);}
  });
 }
}
