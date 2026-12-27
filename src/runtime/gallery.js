import {matching} from './engine.js';
export function populate(shelf,open,source,read,write,createIntro){
 const $=s=>document.querySelector(s);
 const grid=$('#grid'),query=$('#q'),status=$('#status'),fav=$('#favorites'),groups=$('#groups'),mix=$('#mix');
 const liked=read('likes',[]);
 const likes=new Set(shelf.map(a=>a[0].key).filter(k=>Array.isArray(liked)&&liked.includes(k)));
 let tag='',only=false,show=[],last=null;
 // A studio category can have a leading action. Keep it out of the playable index.
 const intros=new Map();
 const entries=shelf.map(([m],index)=>{
   if(createIntro&&!intros.has(m.cat)){
     const intro=createIntro(m);
     intros.set(m.cat,intro);
     grid.append(intro);
   }
   const el=document.createElement('article');
   el.className='entry';
   el.innerHTML='<button class="openwork"><span class="poster"><img width="720" height="432" alt="" decoding="async"><span class="over"><svg class="ico"><use href="#i-play"/></svg></span></span><span class="title">'+m.title+'<small class="note k'+m.group+'">'+m.cat+'</small></span><span class="meta">'+m.chip+'<i></i>'+m.desc+'</span></button><button class="like"><svg class="ico"><use href="#i-heart"/></svg></button>';
   const button=el.querySelector('.openwork'),like=el.querySelector('.like'),thumb=el.querySelector('img');
   if(index>7)thumb.loading='lazy';
   thumb.src=source(m.thumb);
   button.title=m.intro;button.setAttribute('aria-label',m.title+'。'+m.intro);
   button.onclick=()=>open(index);
   like.onclick=()=>{
     if(likes.has(m.key))likes.delete(m.key);else likes.add(m.key);
     write('likes',[...likes]);refresh();
   };
   grid.appendChild(el);return {el,like,m,index};
 });
 const tags=['',...new Set(shelf.map(x=>x[0].cat))];
 tags.forEach((name,i)=>{
   const b=document.createElement('button'),label=name||'全部';
   b.innerHTML='<span class="long">'+label+'</span><span class="brief">'+['全部','娱乐','工具','知识','剧情','测试'][i]+'</span><small>'+shelf.filter(([m])=>!name||m.cat===name).length+'</small>';
   b.setAttribute('aria-label',label);
   b.onclick=()=>{tag=name;refresh();};
   groups.appendChild(b);
 });
 function refresh(){
   show=[];
   const q=query.value.trim();
   let visibleIntros=0;
   for(const [name,el] of intros){
     const hit=!q||q.toLowerCase().split(/\s+/).every(word=>el.dataset.search.includes(word));
     el.hidden=only||!!(tag&&tag!==name)||!hit;
     if(!el.hidden)visibleIntros++;
   }
   [...groups.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(tags[i]===tag)));
   fav.setAttribute('aria-pressed',String(only));$('#count').textContent=likes.size;
   for(const {el,like,m,index} of entries){
     const marked=likes.has(m.key);
     like.setAttribute('aria-pressed',String(marked));like.title=(marked?'取消收藏':'收藏')+'《'+m.title+'》';
     like.setAttribute('aria-label',like.title);
     const yes=matching(m,tag,q,only,likes);el.hidden=!yes;
     if(yes)show.push(index);
   }
   $('#feature').hidden=!!(q||tag||only);
   status.hidden=!((q||only)&&(show.length||visibleIntros));
   status.querySelector('span').textContent=(only?'我的收藏':'搜索结果')+' · '+show.length+' 款';
   if(q&&visibleIntros)status.querySelector('span').textContent='搜索结果 · '+(show.length?show.length+' 款作品，':'')+visibleIntros+' 份提示词';
   $('#none').hidden=show.length+visibleIntros>0;
   $('#none h3').textContent=only&&!likes.size?'还没有收藏':'暂时没找到';
   $('#none p').textContent=only&&!likes.size?'点一下封面右上角的爱心，下次就能在这里找到它。':'换个关键词，或者试试其他分类。';
   mix.disabled=show.length===0;
 }
 fav.onclick=()=>{only=!only;tag='';query.value='';refresh();};
 query.oninput=refresh;
 query.onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing)return;
   const leads=[...intros.values()].filter(el=>!el.hidden);
   if(show.length===1&&!leads.length){query.blur();open(show[0]);}
   else if(!show.length&&leads.length===1)leads[0].click();
 };
 for(const el of document.querySelectorAll('.reset'))el.onclick=()=>{only=false;tag='';query.value='';refresh();};
 mix.title='在当前列表中随机玩一款';mix.setAttribute('aria-label',mix.title);
 mix.onclick=()=>{
   if(!show.length)return;
   const group=show.length>1?show.filter(i=>i!==last):show;
   last=group[Math.floor(Math.random()*group.length)];open(last);
 };
 $('#featured').onclick=()=>open(0);
 refresh();
}
