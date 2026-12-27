let background=.26,effects=.63;
export function adjust(b,f){background=b/100;effects=f/100;}
// 音频随包提供。浏览器可能要求第一次触摸后才允许播放。
export function createAudio(base) {
  const clips={};let visible=false, waiting=false, playing=false, muted=false;
  function getClip(name) {
    if(!clips[name]){
      const a=new Audio(base+name+'.mp3');
      a.loop=name==='bgm'; a.volume=name==='bgm'?background:effects;clips[name]=a;
    }
    return clips[name];
  }
  function start(){
    if(!background||!visible||playing||waiting||muted)return;
    try {
      const a=getClip('bgm'); playing=true;
      const play=a.play();
      if(play && play.catch) play.catch(()=>{playing=false;waiting=true;});
    } catch(e){playing=false;waiting=true;}
  }
  function stop(){
    playing=false;waiting=false;
    for(const name in clips){ try{clips[name].pause();}catch(e){} }
  }
  return {
    show(v){visible=v;if(v)start();else stop();},
    mute(v){muted=v;if(v)stop();else start();},
    retry(){if(waiting){waiting=false;start();}},
    effect(name){
      if(!effects||muted||!visible)return;
      try{
        const a=getClip(name);a.currentTime=0;
        const play=a.play();if(play && play.catch)play.catch(()=>{});
      }catch(e){}
    }
  };
}
export const audio=createAudio('assets/');
