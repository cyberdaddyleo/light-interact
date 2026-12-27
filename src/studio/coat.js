// 共用绘图入口。把作者的设置带进实机包、离线版、设计稿和编辑预览。
// 每个名称、问题和选项都保留在作品的数据里，用户输入永远不作为程序运行。
export function mountEdition(edition,create,base){
 const data=edition.profile.data;
 if(data){data.title=edition.title;data.colors=edition.palette;}
 if(edition.key==='train')edition.profile.nodes.call[2]=edition.title;
 if(edition.key==='orbit')edition.profile.script[0][0]=edition.title;
 if(edition.key==='lantern')edition.profile.chapter.start[2]=edition.title;
 const mod=create(edition);
 const changed=base.title!==edition.title;
 const brand=edition.logoFile||!changed?'':edition.key==='lantern'?'title':'logo';
 const mods=edition.layers,areas=edition.hits,stamp=edition.sticker;
 const active=Object.keys(mods).length||Object.keys(areas).length;
 let begun=false;
 function paint(u,feed,rec){
  // 详情中保留标题和主题色。首屏图层只改推荐流，题库始终来自同一份数据。
  let idx=0,pics=0,block=0,hit=0,kind='';
  const c=u.ctx,draw={...u};
  function part(tag,id,mark,x,y,args,fn){
   const m=feed&&mods[id];
   // 状态变化后只替换仍为原内容的元素，避免遮住后续题目、动态分数或另一张图。
   const d=m&&(tag==='shape'?!begun:tag==='image'?m.original===mark:m.original===mark)?m:null;
   if(rec)rec.layer(id,tag,mark,x,y,fn,args);
   if(d&&d.hidden&&!rec)return;
   if(d){
    c.save();
    if(!rec)c.globalAlpha*=d.alpha/100;
    const L=d.zoom/100;
    c.translate(x+d.x,y+d.y);c.scale(L,L);c.translate(-x,-y);
    if(tag==='text'){
     if(d.copy!=null)args[0]=d.copy;
     if(d.ink)args[4]=d.ink;
    }
   }
   u[fn].apply(u,args);
   if(d)c.restore();
  }
  function text(fn,args){
   const s=String(args[0]);
   if(changed&&s===base.title)args[0]=edition.title;
   if(feed&&edition.action!==base.action&&(s===base.action||(edition.key==='recipe'&&s.indexOf('查看全部 ')===0)))args[0]=edition.action;
   kind='text';
   part('text','t'+(++idx),String(args[0]),args[1],args[2],args,fn);
  }
  draw.text=function(...args){text('text',args);};
  draw.ink=function(...args){text('ink',args);};
  function picture(fn,args){
   if(args[0]===brand){
    const n=edition.key==='lantern',h=edition.key==='link'?53:48;
    draw.ink(edition.title,args[1],args[2]-2,h,n?'#ffe8a4':'#fff5dc',n?'#511c12':edition.key==='pet'?'#72377d':edition.key==='bloom'?'#27523d':'#8b3219',8,4,args[3]*.95,900,'center',n?'#401707':'#571a10');
    return;
   }
   const photo=fn==='photo',name=args[0],fr=(photo?args[7]:args[7])||0;
   if(!u.has(name)||args[3]<=0||(photo?args[11]:args[6])===0)return;
   kind='image';
   part('image','p'+(++pics),name+':'+fr,args[1]+(photo?args[3]/2:0),args[2]+(photo?args[4]/2:0),args,fn);
  }
  draw.img=function(...args){picture('img',args);};
  draw.photo=function(...args){picture('photo',args);};
  if(feed&&(active||rec)){
   for(const name of ['fill','rect','circle','ellipse','line','poly']){
    draw[name]=function(...args){
     if(kind!=='shape'){block++;kind='shape';}
     part('shape','s'+block,'',240,480,args,name);
    };
   }
   draw.hit=function(x,y,w,h,cb){
    const id='h'+(++hit),p=!begun&&areas[id];
    if(rec)rec.area(id,x,y,w,h);
    u.hit(x+(p?p.x:0),y+(p?p.y:0),w,h,(...args)=>{begun=true;cb(...args);});
   };
  }
  mod.paint(draw,feed);
  if(feed&&stamp&&u.has('mascot')&&stamp.alpha>0)u.img('mascot',stamp.x,stamp.y,stamp.size,0,stamp.angle*Math.PI/180,stamp.alpha/100);
 }
 return {feed:(u,record)=>paint(u,true,record),detail:u=>paint(u,false),drawCard:mod.drawCard,canExport:mod.canExport,focus:mod.focus};
}
