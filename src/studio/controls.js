import {spec,pageFields,showNum,saveNum,get,put,fractions,slices} from './forms.js';
import {$,$$,h,btn,icon,combo,line,note,notify,tip,smallTitle,slider} from './uix.js';
import {clone} from './file.js';
const letter='ABCD';
export function pageHead(title,counter=null){
 return h('div','headline',h('h3',{},title),counter? h('span','count',counter):null);
}
export function tabsRow(count,at,select,names=null){
 if(count<=1)return null;
 const cls=count<=4?' few':count>8?' many':'';
 const buttons=Array.from({length:count},(_,i)=>{
  const b=btn(names?names[i]:String(i+1),'',()=>select(i),'pg');
  b.setAttribute('aria-pressed',String(i===at));b.setAttribute('aria-label',names?names[i]:'第 '+(i+1)+' 项');return b;
 });
 return h('nav',{class:'tabsRow'+cls,'aria-label':'切换项目',style:{'--tab-count':Math.min(count,count>8?Math.ceil(count/Math.ceil(count/8)):count)}},buttons);
}
export function swatch(initial,change,label='选择颜色',text=true){
 const color=h('input',{type:'color',value:initial,'aria-label':label});
 const code=h('span',{},initial.toUpperCase());
 const box=h('label',{class:'colorpicker'+(text?'':' badgeColor'),title:label+' '+initial.toUpperCase()},
  h('span',{class:'sample',style:{background:initial}},color),text&&code);
 color.oninput=()=>{color.parentNode.style.background=color.value;code.textContent=color.value.toUpperCase();box.title=label+' '+code.textContent;change(color.value);};
 return box;
}
function fieldValue(i){
 const value=i.value.replace(/[\x00-\x1F\x7F]/g,' ');
 if(value!==i.value){
  const pos=i.selectionStart;i.value=value;
  if(pos!=null)i.setSelectionRange(pos,pos);
 }
 return value;
}
export function textField(label,v,max,write,opt={}){
 const labelTag=h('span','fieldName',label);
 const count=h('small','len',(v||'').length+' / '+max);
 const input=h(opt.long?'textarea':'input',{value:v,maxLength:max,autocomplete:'off','aria-label':label,placeholder:opt.placeholder||'请输入'+label,spellcheck:false});
 if(opt.long)input.rows=2;
 if(opt.id)input.id=opt.id;
 function submit(){
  fieldValue(input);
  count.textContent=input.value.length+' / '+max;
  input.classList.toggle('isInvalid',!input.value.trim());
  write(input.value);
  if(opt.onEdit)opt.onEdit(input.value);
 }
 input.oninput=e=>{if(!e.isComposing)submit();};
 input.oncompositionend=submit;
 const box=h('label','field'+(opt.half?' half':''),h('span','fieldHead',labelTag,count),input);
 return box;
}
function renderField(c,f){
 const v=get(c.ed,f.path),key=f.path.join('.'),p=c.ed.profile;
 const name=f.alias?get(p,f.alias)+' · 元':f.label;
 const change=x=>{
  if(f.weather!=null)c.weather=f.weather;
  if(f.path[2]==='extra')c.weather=+f.path[3];
  c.commit(key,()=>{put(c.ed,f.path,x);if(key==='title'||key==='action')c.clearTextConflict(maybeText(v));});
 };
 const maybeText=v=>typeof v==='string'?v:'';
 const stack=(node)=>h('div','field'+(f.half?' half':''),h('span','fieldHead',name),node);
 const select=(a,b,cb)=>combo(a,b,cb,name);
 if(f.kind==='text'){
  if(f.badge){
   const i=h('input',{value:v,maxLength:f.max,'aria-label':f.label,placeholder:'选项 '+f.badge,spellcheck:false,autocomplete:'off'});
   const update=()=>{fieldValue(i);i.closest('.choice')?.classList.toggle('isInvalid',!i.value.trim());change(i.value);};
   i.oninput=e=>{if(!e.isComposing)update();};i.oncompositionend=update;
   const axis=f.axis>=0?p.data.axes[f.axis]:'';
   return h('label',{class:'choice',title:axis?'对应「'+axis+'」 · 最多 '+f.max+' 字':'最多 '+f.max+' 字'},h('b',{},f.badge),i,axis?h('span','axisName',axis):null);
  }
  const onEdit=c.m.key==='pet'&&f.path[1]==='actions'?x=>{
   const opt=$('#panel select')?.options[Number(f.path[2])];
   if(opt)opt.textContent=x||'未命名动作';
  }:null;
  return textField(name,v,f.max,change,{...f,onEdit,id:key==='title'?'titleInput':null});
 }
 if(f.kind==='num'){
  const format=()=>String(showNum(get(c.ed,f.path),f));
  const i=h('input',{type:'number',inputMode:'decimal',step:f.step,min:f.min,max:f.max,value:format(),'aria-label':name});
  function valid(){
   const n=Number(i.value),t=(n-f.min)/f.step;
   return i.value!==''&&Number.isFinite(n)&&n>=f.min&&n<=f.max&&Math.abs(Math.round(t)-t)<.0001;
  }
  i.oninput=()=>{if(valid())change(saveNum(+i.value,f));i.classList.toggle('isInvalid',!valid());};
  i.onblur=()=>{if(!valid()){i.value=format();i.classList.remove('isInvalid');notify('请输入 '+f.min+' 到 '+f.max+' 之间的数，步长为 '+f.step,3700);}};
  return h('label','field'+(f.half?' half':''),h('span','fieldHead',name,h('small','len',f.min+' – '+f.max)),i);
 }
 if(f.kind==='select'){
  const source=f.opts?get(p,f.opts):null;
  const opts=source?source.map((z,i)=>[i,Array.isArray(z)?z[0]:z]):f.options;
  const pic=f.icons?h('img',{class:'flowerIcon',src:c.pic(f.icons+v),alt:''}):null;
  const sel=select(opts,v,x=>{change(x);if(pic)pic.src=c.pic(f.icons+x);if(f.refresh)c.panel(true);});
  return stack(pic?h('div','withPic',pic,sel):sel);
 }
 if(f.kind==='color')return stack(swatch(v,change,name));
 if(f.kind==='swatches'){
  const colors=v.split(',');
  return stack(h('div','swatches',colors.map((s,j)=>swatch('#'+s,x=>{colors[j]=x.slice(1).toUpperCase();change(colors.join(','));},name+' '+(j+1),false))));
 }
 if(f.kind==='look'){
  const value=v.split(''),names=['发型','上装','下装','配包'];
  return stack(h('div','looks',value.map((s,j)=>combo(p.pieces[j].map((x,i)=>[String(i),x]),s,x=>{value[j]=x;change(value.join(''));},name+' '+names[j]))));
 }
 if(f.kind==='pizza'){
  const [a,b,n]=v;
  const slicesSelect=combo(slices.map(x=>[x,'切成 '+x+' 片']),n,x=>{
   const [aa,bb]=fractions(x).find(pair=>pair[0]===a&&pair[1]===b)||[1,x];change([aa,bb,x]);c.panel(true);
  },'切成几片');
  const fractionSelect=combo(fractions(n).map(([a,b])=>[a+'/'+b,a+' / '+b+'     （取 '+(n*a/b)+' 片）']),a+'/'+b,x=>{const [a,b]=x.split('/').map(Number);change([a,b,n]);c.panel(true);},'顾客要的分数');
  const graph=h('div','pizzaViz');
  for(let j=0;j<n;j++)graph.append(h('i',{class:j<n*a/b?'yes':''}));
  return h('div','field',smallTitle('一张披萨'),slicesSelect,smallTitle('顾客要的分数'),fractionSelect,graph,note('这道题的答案是 '+n*a/b+' 片。'));
 }
}
export function formPanel(c){
 const t=c.tab,s=spec(c.m),basic=t===2,index=basic?0:c.pages[t],rows=s.tabs[t],item=basic?s.basic:rows[index];
 const head=pageHead(basic?'基础设置':s.names[t+2],!basic&&rows.length>1?(index+1)+' / '+rows.length:'');
 const body=h('div','formBody');
 if(!basic){
  const tabs=tabsRow(rows.length,index,n=>{c.jump(t,n);});
  if(tabs)body.append(tabs);
  const skip=c.m.group===4&&t===0&&c.m.key!=='lens'&&c.m.key!=='career';
  if(!skip||item.pic){
   const data=c.ed.profile.data;
   const title=t===1&&index<3&&data&&data.mode!=='duo'?'结果 '+(index+1)+'  /  '+data.axes[index]+'占比最高':item.title;
   const info=h('div','groupName',item.pic&&h('img',{src:c.pic(item.pic),alt:''}),h('span',{},title));
   body.append(info);
  }
 }
 let options=false;
 const grid=h('div','fields');
 pageFields(c.m,c.ed,item).forEach(f=>{
  if(f.path[2]==='extra'||f.axis>=0)f={...f,label:c.ed.profile.data.axes[f.axis>=0?f.axis:Number(f.path[3])]};
  if(f.badge&&!options){grid.append(h('span','optionsTitle','选项'));options=true;}
  grid.append(renderField(c,f));
 });
 body.append(grid);
 if(basic){
  const row=h('div','swatchLine');
  c.ed.palette.forEach((s,i)=>row.append(swatch(s,x=>c.commit('palette-'+i,()=>c.ed.palette[i]=x),'主题色 '+(i+1),false)));
  body.append(smallTitle('主题颜色',btn('恢复原色','',()=>{c.commit('palette',()=>c.ed.palette=clone(c.m.base.palette));c.panel(true);},'plain')),row,
   note(c.m.images.logo||c.m.images.title?'改名后，原来的美术字会换成文字标题。也可以在换图中放入自己的标题图。':'颜色会应用到文字、底色或控件。想调整插图，请打开「换图」。'));
  const sample=c.info.samples[c.m.key];
  if(sample)body.append(btn('载入示例「'+sample.draft.edition.title+'」','folder',()=>c.example(c.m.key),'btn line full'));
  body.append(line(btn('导入草稿','up',()=>c.pickDraft(),'btn line'),btn('还原整款','retry',()=>c.revertAll(),'btn line')));
 }else{
  const noteText=c.ed.profile.data?.mode==='solo'&&!t?'三个选项分别对应'+c.ed.profile.data.axes.join('、')+'。显示顺序会变动，按对应方向计票。':item.note;
  if(noteText)body.append(tip(noteText));
  if(c.m.key==='duo'&&t===0)body.append(btn('试试双人露营示例','folder',()=>c.example(),'plain example'));
  if(c.m.group===4&&t===1&&index<4)body.append(btn('保存这张结果卡','camera',()=>c.shoot(),'btn line full'));
 }
 return [head,body];
}
export function musicPanel(c){
 const {store,ed,m}=c;
 const ss=store.info.music;
 const listening=!c.live.sound.muted&&ed.volume&&c.live.sound.clips.bgm&&!c.live.sound.clips.bgm.paused;
 const preview=btn(listening?'静音':'试听',listening?'pause':'play',()=>{
  if(!ed.volume)c.commit('music:volume',()=>ed.volume=25,'sound');
  c.live.mute(!!listening);
  c.panel(true);
 },'btn line');
 const hero=h('div','musicBox',h('div','record',h('img',{src:store.url(m.thumb),alt:''})),h('div','musicTitle',h('b',{},ss[ed.bgm].name),note('循环配乐')),preview);
 const trackRows=Object.entries(ss).map(([key,s],i)=>{
  const use=ed.bgm===key,home=m.base.bgm===key;
  return h('button',{class:'track','aria-pressed':String(use),onclick:()=>{
   c.commit('track',()=>{ed.bgm=key;if(!ed.volume)ed.volume=26;},'sound');
   c.live.mute(false);c.panel(true);
  }},h('span','trackNo',String(1+i).padStart(2,'0')),h('b',{},s.name),home?h('small',{},'原配乐'):null,use?icon('check'):icon('try'));
 });
 return [pageHead('音乐与音效','17 首'),h('div','formBody',hero,
  slider('配乐音量',ed.volume,0,100,1,x=>c.commit('music:volume',()=>ed.volume=x,'sound'),'%'),
  slider('音效音量',ed.effects,0,100,1,x=>c.commit('music:effects',()=>ed.effects=x,'sound'),'%'),
  note('音量会写进导出作品，画面下方的静音只影响本机试听。'),
  smallTitle('选择配乐',btn('试听音效','loud',()=>{c.live.mute(false);const ids=Object.keys(m.effects);c.live.sound.effect(ids.includes('tap')?'tap':ids[0]);},'plain')),
  h('div','tracks',trackRows))];
}
