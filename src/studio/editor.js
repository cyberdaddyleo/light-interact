import {productName,pageTitle,bindAbout,about} from './about.js';
import {Store} from './package.js';
import {clone,eq,download} from './file.js';
import {Live} from './live.js';
import {$,$$,h,btn,icon,note,tip,line,smallTitle,read,write,ask,fail,pick,showing,notify,pop,closePop,Drafts} from './uix.js';
import {spec,pageFields,importDraft,cleanEdition,get,put} from './forms.js';
import {formPanel,musicPanel} from './controls.js';
import {setupBooth,modelsPanel,mediaPanel} from './media.js';
import {initDrag,designPanel,snapshot,hideDiagram} from './design.js';
import {draftFile,emit,exportPanel,shoot,help} from './output.js';
import {populate} from '../runtime/gallery.js';
import {promptEntry} from './prompts.js';
const $room=$('#room'),main=$('#shelf'),panel=$('#panel');
class Studio{
 constructor(){
  this.store=new Store();this.info=this.store.info;
  this.live=new Live(this.store);
  this.drafts=new Drafts();
  this.view='library';this.m=null;this.launchID=0;this.timer=0;this.saving=0;this.seq=0;this.modified=0;this.written=0;
  this.openBooth=setupBooth(this);
  this.garden();this.bind();initDrag(this);
  this.drafts.ready.then(()=>this.draftCount());
 }
 garden(){
  for(const i of $$('.robotMark'))i.src=this.store.url(this.info.robot);
  $('#feature img').src=this.store.url(this.info.hero);
  populate(this.info.items.map(m=>[m]),index=>this.start(this.info.items[index],false),id=>this.store.url(id),read,write,promptEntry);
  $$('.entry').forEach((el,i)=>{
   const m=this.info.items[i];
   const change=btn('改这款','pen',()=>this.start(m,true),'cardEdit','修改'+m.title);
   el.dataset.key=m.key;el.append(change);
  });
  $('#featureEdit').onclick=()=>this.start(this.info.items[0],true);
  $('#boothLink').onclick=()=>this.openBooth();
  $('#draftList').onclick=()=>this.savedList();
  $('#importLink').onclick=()=>this.pickDraft();
  $('#help').onclick=help;bindAbout(this.info.usage);
  $('#boot').remove();
 }
 bind(){
  $('#homeLogo').onclick=$('#toHome').onclick=()=>this.library();
  $('#undo').onclick=()=>this.undo(false);$('#redo').onclick=()=>this.undo(true);
  $('#projectName').onclick=()=>{if(this.view==='edit'){this.jump(2);const n=$('#titleInput');n?.focus();n?.select();}};
  $('#editWork').onclick=()=>this.enterEdit();
  $('#mute').addEventListener('click',()=>{if(this.view==='edit'&&this.tab===4)this.panel(true);});
  $('#saveDraft').onclick=()=>{this.saveNow(true);this.emit('draft');};
  $('#export').onclick=()=>exportPanel(this).catch(fail);
  $('#apply').onclick=()=>this.play(true);
  $('#expand').onclick=()=>this.play(false);
  $('#again').onclick=()=>{
   if(this.view==='edit'&&this.tab===5){this.jump(2);return;}
   this.showPreview(true);
  };
  $('#feed').onclick=()=>this.switchMode('feed');$('#detail').onclick=()=>this.switchMode('detail');
  $('#reset').onclick=()=>this.restore();
  $('#shot').onclick=()=>this.shoot();
  window.addEventListener('keydown',e=>{
   if(showing()||this.view==='library'||e.isComposing)return;
   if(e.key==='Escape'){
    e.preventDefault();if(this.view==='play'&&this.inEditor)this.enterEdit();else this.library();return;
   }
   if((e.ctrlKey||e.metaKey)&&this.view==='edit'){
    const key=e.key.toLowerCase();
    if(key==='s'){e.preventDefault();$('#saveDraft').click();}
    if(key==='z'&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){e.preventDefault();this.undo(e.shiftKey);}
   }
  });
  window.addEventListener('pagehide',()=>this.saveNow());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.saveNow();});
 }
 pic(id){return this.live.source(this.m,this.media,id);}
 shot(){return this.live.shot();}
 shoot(){return shoot(this);}
 emit(kind){return emit(this,kind);}
 draftCount(){
  const n=this.drafts.cache.size;
  $('#draftCount').textContent=n||'';$('#draftCount').hidden=n===0;
  $$('.entry').forEach(el=>{
   const hit=this.drafts.cache.has(el.dataset.key);
   const button=$('.cardEdit',el);
   $('span',button).textContent=hit?'继续改':'改这款';
   button.classList.toggle('saved',hit);
  });
 }
 async savedList(){
  await this.drafts.ready;
  const rows=Array.from(this.drafts.cache.values()).sort((a,b)=>b.time-a.time);
  const list=h('div','draftStack');
  for(const item of rows){
   const m=this.info.items.find(m=>m.key===item.key);if(!m)continue;
   const t=new Date(item.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
   list.append(h('div','draftRow',
    h('button',{class:'draftPick',onclick:()=>{closePop();this.start(m,true,item);}},h('img',{src:this.store.url(m.thumb),alt:''}),
      h('span',{},h('b',{},item.ed.title||'未命名作品'),h('small',{},m.title+' · '+t))),
    btn('','save',()=>{const b=draftFile(item);download(b.blob,b.name);},'round','下载'+item.ed.title+'的草稿'),
    btn('','trash',()=>ask('删除本机草稿？','确认删除「'+item.ed.title+'」的本机草稿吗？已下载的文件会保留。','删除',async()=>{await this.drafts.save(item.key,null);this.draftCount();this.savedList();},true),'round','删除'+item.ed.title+'的草稿')
   ));
  }
  if(!rows.length)list.append(h('div','emptyDraft',h('img',{src:this.store.url(this.info.robot),alt:''}),h('b',{},'这里会收好你的修改'),note('打开任意作品，点「改这款」就能开始。')));
  pop('我的草稿',h('div','draftBody',
    line(btn('导入 JSON 草稿','up',()=>this.pickDraft(),'btn green'),btn('改编示例','folder',()=>this.browseExamples(),'btn line')),
    list,tip(this.drafts.db?'自动保存最近一次改动，每款一份。想保留多个版本或换设备，请分别下载 JSON 草稿。':'当前浏览器仅临时保存。退出前请务必下载 JSON 草稿。')),'draftWindow');
 }
 pickDraft(){
  pick('.json,application/json',async f=>{
   if(f.size>90*1024*1024)throw Error('请选择创作台导出的单款 JSON 草稿');
   const item=await importDraft(await f.text(),this.info);
   this.bring(item);
  });
 }
 browseExamples(){
  const hints={link:'关卡、猫咪名片和手办贴纸',trip:'六人出游的名单及垫付金额',fraction:'十二道等值分数订单',train:'十二个分镜和五个结局',duo:'两人轮流回答的七个问题和四种结果'};
  const cards=Object.entries(this.info.samples).map(([key,s])=>{
   const title=s.draft.edition.title,m=this.info.items.find(m=>m.key===key);
   return h('button',{class:'sampleCard','aria-label':'改编示例 '+title,onclick:()=>this.example(key)},
    h('img',{src:this.store.url(s.thumb),alt:''}),h('span','sampleCopy',h('small',{},m.cat),h('b',{},title),note(hints[key])),icon('pen'));
  });
  pop('五款改编示例',h('div','sampleBody',
   note('点一款进入编辑。原版一直保留在作品库里。'),cards,
   btn('返回我的草稿','back',()=>this.savedList(),'btn line')),'draftWindow');
 }
 async example(key='duo'){
  try{
   const sample=this.info.samples[key];
   if(!sample)throw Error('请从作品库重新选择一份改编示例');
   const item=await importDraft(JSON.stringify(sample.draft),this.info);
   await this.bring(item);
  }catch(e){fail(e);}
 }
 async bring({m,ed,media}){
  await this.saveNow();await this.drafts.ready;
  const accept=async()=>{
   closePop();
   if(this.m===m&&this.view==='edit'){
    this.commit('import',()=>{this.ed=ed;this.media=media;},'none',true);this.jump(0,0);
   }else await this.start(m,true,{key:m.key,time:Date.now(),ed,media},true);
   notify('已载入「'+ed.title+'」');
  };
  if(this.drafts.cache.has(m.key))ask('用导入的版本继续？','本机已有「'+m.title+'」的草稿。导入后会更新这一款，可以先下载旧版本。','载入草稿',accept,false,{name:'先存旧版',go:()=>{const b=draftFile(this.drafts.cache.get(m.key));download(b.blob,b.name);this.bring({m,ed,media});}});
  else accept().catch(fail);
 }
 async saveNow(force=false){
  clearTimeout(this.saving);
  if(!this.m||!this.inEditor||(!force&&this.written===this.modified))return this.pendingSave;
  if(this.view==='library')return;
  const m=this.m,key=m.key,ed=clone(this.ed),media={...this.media},time=Date.now(),n=this.modified;
  this.written=n;const seq=++this.seq;
  const isOriginal=eq(ed,m.base)&&!Object.keys(media).length;
  const item=isOriginal&&!force?null:{key,ed,media,time};
  this.pendingSave=this.drafts.save(key,item);
  const ok=await this.pendingSave;this.draftCount();
  if(this.m===m&&this.modified===n&&this.seq===seq){
   $('#saved').textContent=!ok?'仅当次保留':item?'已自动保存':'原版';
   if(!ok&&!this.warned){this.warned=true;notify('本机无法持久保存，请点「保存草稿」下载 JSON 文件',5000);}
  }
 }
 scheduleSave(){
  this.modified++;$('#saved').textContent='保存中…';clearTimeout(this.saving);
  this.saving=setTimeout(()=>this.saveNow(),380);
 }
 historyItem(){return {ed:clone(this.ed),media:{...this.media}};}
 commit(key,callback,effect='preview',separate=false){
  if(!this.m)return;
  const now=Date.now(),last=this.lastCommit;
  if(separate||last?.key!==key||now-last.time>800){
   this.history.push(this.historyItem());
   if(this.history.length>45)this.history.shift();
  }
  this.lastCommit={key,time:now};this.future=[];
  const before=this.ed;
  const hadLogo=before.logoFile||before.title===this.m.title;
  callback();
  if(before===this.ed&&(this.m.images.logo||this.m.images.title)&&hadLogo!==(this.ed.logoFile||this.ed.title===this.m.title))this.alignLayers();
  this.toolbar();this.scheduleSave();
  if(effect==='sound')this.live.sound.sync(this.m,this.ed);
  else if(effect==='diagram'||effect==='sticker'){
   cancelAnimationFrame(this.drawFrame);this.drawFrame=requestAnimationFrame(()=>snapshot(this));
  }else if(effect==='preview')this.deferPreview();
 }
 alignLayers(){
  // Replacing an illustration logo with a typed name changes the numbering of later text and image layers.
  if(!this.live.images||this.m!==this.live.m||!Object.keys(this.ed.layers).length)return;
  const groups=this.live.capture(this.ed,true).groups;
  const out={},unmatched=[];
  for(const [id,d] of Object.entries(this.ed.layers)){
   if(id[0]==='s'||groups.some(g=>g.id===id&&g.mark===d.original))out[id]=d;
   else unmatched.push([id,d]);
  }
  for(const [id,d] of unmatched){
   const next=groups.find(g=>g.id[0]===id[0]&&g.mark===d.original&&!out[g.id]&&Math.abs(+g.id.slice(1)-Number(id.slice(1)))===1);
   if(next)out[next.id]=d;
   else if(!out[id])out[id]=d;
  }
  this.ed.layers=out;
 }
 clearTextConflict(value){
  for(const [id,d] of Object.entries(this.ed.layers)){
   if(id[0]!=='t'||d.original!==value)continue;
   delete this.ed.layers[id];
  }
 }
 undo(redo){
  const source=redo?this.future:this.history,dest=redo?this.history:this.future;
  if(!source.length)return;dest.push(this.historyItem());
  const prior=source.pop();this.ed=prior.ed;this.media=prior.media;this.lastCommit=null;
  this.scheduleSave();this.toolbar();this.panel(true);this.showPreview();
 }
 restore(){
  const t=this.tab,m=this.m;
  this.commit('reset',()=>{
   if(t<3){
    const config=spec(m),group=t===2?config.basic:config.tabs[t][this.pages[t]];
    for(const f of pageFields(m,this.ed,group))put(this.ed,f.path,clone(get(m.base,f.path)));
    if(t===2)this.ed.palette=m.base.palette.slice();
   }else if(t===3){
    delete this.media[this.imageID];this.ed.logoFile=!!(this.media.logo||this.media.title);
   }else if(t===4){
    for(const prop of ['bgm','volume','effects'])this.ed[prop]=m.base[prop];
   }else if(t===5){this.ed.layers={};this.ed.hits={};}
   else{this.ed.sticker=null;delete this.media.mascot;}
  },'none',true);
  this.panel(true);this.showPreview();
  notify('本页已还原，可点撤销恢复');
 }
 revertAll(){
  ask('还原整款作品？','会把文字、玩法、图片、声音和首屏设计都恢复到原版。你可以在本次编辑里撤销。','还原整款',()=>{
   this.commit('resetall',()=>{this.ed=clone(this.m.base);this.media={};},'none',true);
   this.jump(2);notify('已恢复原版');
  },true);
 }
 async start(m,edit,record=null,imported=false){
  const token=++this.launchID;
  try{
   await this.saveNow();await this.drafts.ready;
   if(token!==this.launchID)return;
   this.leaveWork();
   this.m=m;this.ed=clone(m.base);this.media={};this.record=null;
   const stored=record||this.drafts.cache.get(m.key);
   if(edit&&stored){
    try{this.ed=cleanEdition(m,stored.ed,this.info,true);this.media={...stored.media};this.record=stored;}
    catch{notify('当前草稿格式不兼容，已打开原版。');}
   }
   this.inEditor=!!edit;this.returnJump=false;this.history=[];this.future=[];this.pages=[0,0];
   this.hot=false;this.imageID=null;this.layerID=null;this.drawn=null;this.lastCommit=null;
   this.written=this.modified=0;this.weather=0;
   this.tab=m.group===4?0:2;
   $('#saved').textContent=this.record?'已载入草稿':'';
   this.lastFocus=document.activeElement;
   this.setView(edit?'edit':'play');
   this.rail();this.toolbar();if(edit)this.panel();
   if(imported)this.scheduleSave();
   await this.showPreview();
  }catch(e){console.error(e);fail(e);}
 }
 async enterEdit(){
  if(!this.m)return;
  const wasActive=this.inEditor;
  if(!wasActive&&this.drafts.cache.has(this.m.key)){
   const m=this.m,item=this.drafts.cache.get(m.key);
   ask('接着上次的修改？','这款作品有一份本机草稿「'+item.ed.title+'」。从原版开始后，新改动会写入这款草稿。','继续草稿',()=>this.start(m,true,item),false,{name:'从原版改',go:()=>{this.inEditor=true;this.enterEdit();}});
   return;
  }
  if(!wasActive&&this.live.locate){
   const [t,n]=this.live.locate();
   if(spec(this.m).tabs[t]?.[n]){
    this.pages[t]=n;this.tab=t;
    if(this.m.group===4&&(t===1||n>0))this.live.show('detail');
   }
  }
  this.inEditor=true;this.setView('edit');this.toolbar();this.panel();
  if(this.tab===5||this.tab===6&&this.ed.sticker||this.returnJump)this.showPreview();
  this.returnJump=false;
 }
 setView(name){
  const wasHidden=$room.hidden;this.view=name;$room.hidden=false;
  $room.className=name==='play'?'viewPlay':'viewEdit';
  main.inert=true;document.body.classList.add('working');
  if(wasHidden||!$room.contains(document.activeElement)||!document.activeElement.getClientRects().length)$('#toHome').focus({preventScroll:true});
  this.live.lastSize='';this.live.resize();
  if(name==='play')hideDiagram(this);
  document.title=(name==='play'?'试玩':'编辑')+' · '+(this.ed.title||this.m.title)+' · '+productName;
 }
 toolbar(){
  $('#projectName b').textContent=this.ed.title||'未命名作品';
  $('#projectName').disabled=this.view==='play';
  $('#undo').disabled=!this.history.length;$('#redo').disabled=!this.future.length;
  $('#editWork span').textContent=this.inEditor?'返回编辑':'改这款';
  $('#toHome span').textContent='作品库';
 }
 rail(){
  const names=spec(this.m).names;
  const rails=[[2,'基础设置','sliders'],[0,names[0],'list'],[1,names[1],'medal'],[3,'换图','photo'],[4,'音乐','music'],[5,'首屏设计','layers'],[6,'三维手办','cube']];
  $('#rail').replaceChildren(...rails.map(([i,label,id])=>{
   const b=btn(label,id,()=>this.jump(i),'tool',label);b.dataset.t=i;return b;
  }));
 }
 panel(keep=false){
  if(!this.m||this.view!=='edit')return;
  const old=keep?panel.scrollTop:0,t=this.tab;
  for(const button of $$('.tool'))button.setAttribute('aria-pressed',String(+button.dataset.t===t));
  $('#reset span').textContent=t===3?'还原图片':t===5?'重置设计':t===6?'移除贴纸':'还原本页';
  $('#reset').disabled=t===6&&!this.ed.sticker;
  const accent=this.ed.profile?.data?.colors?this.ed.palette[2]:'#ba3355';
  const bright=parseInt(accent.slice(1,3),16)*.3+parseInt(accent.slice(3,5),16)*.58+parseInt(accent.slice(5,7),16)*.12;
  panel.style.setProperty('--badge',bright<160?accent:this.ed.palette[3]&&/^(#[0-9a-fA-F]{6})$/.test(this.ed.palette[3])?'#186454':'#ad542e');
  panel.replaceChildren(...(t<=2?formPanel(this):t===3?mediaPanel(this):t===4?musicPanel(this):t===5?designPanel(this):modelsPanel(this)));
  panel.scrollTop=old;
 }
 jump(t,n){
  this.tab=t;this.lastCommit=null;this.weather=0;
  if(n!=null)this.pages[t]=n;
  if(t!==5)this.hot=false;
  if(t!==5&&t!==6)hideDiagram(this);
  this.panel();this.showPreview();
 }
 deferPreview(){
  clearTimeout(this.timer);this.timer=setTimeout(()=>this.showPreview(),100);
 }
 showPreview(start=false){
  clearTimeout(this.timer);this.timer=0;
  if(!this.m)return Promise.resolve();
  const edit=this.view==='edit',tab=this.tab;
  const design=edit&&(tab===5||tab===6&&!!this.ed.sticker);
  let focus=null;
  if(edit&&!start&&tab<2)focus=[tab,this.pages[tab],this.weather];
  else if(edit&&!start&&tab===4)focus=this.live.session?.mode||'feed';
  if(!design)hideDiagram(this);
  this.previewPromise=this.live.open(this.m,this.ed,this.media,focus,design).then(ok=>{
   if(!ok||!this.m)return;
   if(design){snapshot(this);if(tab===5)this.panel(true);}
  }).catch(e=>{fail(e);});
  return this.previewPromise;
 }
 async flushPreview(){
  if(this.timer)await this.showPreview();else await this.previewPromise;
  if(!this.live.images)throw Error('请先点「重来」加载作品图片');
 }
 async play(reset){
  if(!this.m)return;
  try{
   if(reset)cleanEdition(this.m,this.ed,this.info);
   await this.flushPreview();
   const fromDesign=this.tab>=5,fromSeed=this.tab<2;
   this.returnJump=fromDesign||reset||fromSeed;
   this.setView('play');this.toolbar();
   this.live.design=false;
   if(reset||fromDesign)await this.showPreview(true);
   else this.live.sound.start();
  }catch(e){fail(e);}
 }
 switchMode(to){
  if(this.view==='edit'&&(this.tab===5||this.tab===6&&this.ed.sticker)){
   if(to==='detail'){this.tab=2;hideDiagram(this);this.live.design=false;this.panel();this.showPreview().then(()=>this.live.show(to));}
   return;
  }
  this.live.show(to);
 }
 leaveWork(){
  clearTimeout(this.saving);clearTimeout(this.timer);cancelAnimationFrame(this.drawFrame);
  this.timer=0;this.live.close();hideDiagram(this);panel.replaceChildren();
 }
 library(){
  this.launchID++;this.saveNow();this.leaveWork();
  this.view='library';this.m=null;this.ed=null;this.media=null;this.record=null;this.history=[];this.future=[];this.inEditor=false;
  $room.hidden=true;main.inert=false;document.body.classList.remove('working');document.title=pageTitle;
  this.lastFocus?.focus?.({preventScroll:true});
 }
 async addStamp(data){
  if(!this.m){
   const grid=h('div','targetList');
   for(const m of this.info.items){
    grid.append(h('button',{class:'target',onclick:async()=>{closePop();await this.start(m,true);if(this.m===m)this.addStamp(data);}},h('img',{src:this.store.url(m.thumb),loading:'lazy',alt:''}),m.title));
   }
   pop('把「'+data.name+'」放到哪一款？',grid,'targets');return;
  }
  const prev=this.ed.sticker;
  this.commit('stamp',()=>{
   this.ed.sticker={x:prev?.x??66,y:prev?.y??145,angle:prev?.angle??0,size:prev?.size??118,alpha:prev?.alpha??100,name:data.name};
   this.media.mascot=data.data;
  },'none',true);
  this.jump(6);notify('已加入「'+data.name+'」，可以拖动调整位置');
 }
}
try{
 const studio=new Studio();
 const hash=location.hash.slice(1);
 if(hash){
  const [mode,key]=hash.split('/'),target=studio.info.items.find(m=>m.key===key);
  if(target&&['edit','play'].includes(mode))studio.start(target,mode==='edit');
  if(mode==='drafts')studio.savedList();
  if(mode==='models')studio.openBooth();
  if(mode==='about')about();
 }
}catch(e){
 console.error(e);const tip=$('#bootTip');
 if(tip)tip.textContent='打开时遇到问题，请重新解压完整文件，并用电脑浏览器打开。';
}
