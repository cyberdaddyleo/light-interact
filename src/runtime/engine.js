import {stage} from './stage.js';

// Convert between the screen and the 480 × 960 play area. Extra screen space holds background art.
export function frame(canvas,images,store,font,card=false){
  const w=canvas.width,h=canvas.height,s=Math.min(w/(card?480:506),h/(card?960:988));
  const dx=w/2-s*240,dy=h/2-s*480;
  return {
    canvas,images,store,font,dx,dy,s,box:{left:0,top:0,right:480,bottom:960},
    viewport:{left:-dx/s,top:-dy/s,right:(w-dx)/s,bottom:(h-dy)/s},
    isPointInteractive(){return true;},
    applyDesignTransform(c){c.setTransform(s,0,0,s,dx,dy);}
  };
}
export function remember(key,initial=0,save=()=>{}){
  let best=Number.isSafeInteger(initial)&&initial>=0?initial:0;
  const mask=['pet','train','case','orbit','lantern'].includes(key);
  return {get best(){return best;},recordBest(v){
    if(!Number.isSafeInteger(v)||v<0)return;
    const next=mask?best|v:Math.max(best,v);
    if(next!==best){best=next;save(best);}
  }};
}
export function mount(pair,audio,root){
  let app=root,current,scene;
  const paint=(dt=0)=>{scene.update(dt);scene.render(app.canvas.getContext('2d'));};
  function show(name){
    scene?.unmount();current=name;
    scene=stage(pair[name],audio);scene.mount(app);paint();
  }
  show('feed');
  return {
    paint,show,get mode(){return current;},
    change(host){scene.unmount();app=host;scene.mount(app);paint();},
    cancel(){scene.cancelPress();},
    close(){scene.unmount();},
    event(type,px,py,e){
      const p={x:(px-app.dx)/app.s,y:(py-app.dy)/app.s};
      if(scene.onPointer(type,p,e)==='enter-detail')show('detail');
    },
    card(){return !!pair.canExport?.();},
    print(canvas){
      const card=this.card(),w=1080,h=card?2160:Math.round(w*app.canvas.height/app.canvas.width);
      canvas.width=w;canvas.height=h;
      // Use the same state in a temporary renderer, without changing the live hit map or elapsed time.
      const clone=frame(canvas,app.images,{best:app.store.best,elapsed:app.store.elapsed,recordBest(){}},app.font,card);
      const copy=stage(card?pair.drawCard:pair[current],{retry(){},effect(){}});
      copy.mount(clone);copy.update(0);copy.render(canvas.getContext('2d'));copy.unmount();
      return card;
    }
  };
}
export function portable(meta,getSource,profile){
  // Encode user-entered text so that literal HTML is inert when a modified work is downloaded.
  const overrides=profile?'const workEdits='+JSON.stringify({[meta.key]:profile}).replace(/</g,'\\u003c').replace(/>/g,'\\u003e')+';':'';
  const ids=new Set([meta.thumb,meta.font,...Object.values(meta.images),...Object.values(meta.audio)]);
  const parts=['<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>',meta.title,' · 离线试玩</title>',getSource('theme'),'</head><body>',getSource('shell'),getSource('ofl')];
  for(const id of ids)parts.push(getSource(id));
  parts.push('<scr'+'ipt id="setup">const shelf=[],single=true;'+overrides+'</scr'+'ipt>',getSource('item-'+meta.key),getSource('runtime'),'</body></html>');
  return parts;
}
export function matching(meta,tag,query,only,likes){
  const corpus=(meta.title+' '+meta.intro+' '+meta.cat+' '+meta.chip+' '+meta.desc+' '+meta.key+' '+meta.find+' '+meta.id).toLowerCase();
  return (!tag||meta.cat===tag)&&(!only||likes.has(meta.key))&&query.toLowerCase().trim().split(/\s+/).every(x=>corpus.includes(x));
}
export function view(W,H,dpr=1){
  // Keep a usable size even on short desktops and in landscape.
  const h=Math.max(1,Math.min(H,W/.517)),w=Math.max(1,Math.min(W,h*.576));
  const z=Math.min(2.75,Math.max(1,dpr),1250/w,2470/h);
  return {w:Math.round(w),h:Math.round(h),W:Math.round(w*z),H:Math.round(h*z)};
}
