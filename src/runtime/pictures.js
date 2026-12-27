// 只把当前作品用到的图解码到内存。猫册动态帧和摆件图集延迟到首次使用。
export async function prepare(m,open,live,progress){
 const queue=[],images={};
 for(const [id,src] of Object.entries(m.images)){
   if(m.key==='link'&&/^(wave|wink|wheel|lily|fruit|dusk)/.test(id)){
     let request=null,im=null;
     Object.defineProperty(images,id,{enumerable:true,get(){
       if(!request&&live()){
        request=open(id,src).then(pic=>{if(live())im=pic;},()=>{im=null;});
       }
       return im;
     }});
   }else queue.push([id,src]);
 }
 let pos=0,done=0;
 async function task(){
   while(pos<queue.length&&live()){
     const [id,src]=queue[pos++];
     images[id]=await open(id,src);
     if(live())progress(++done,queue.length);
   }
 }
 await Promise.all(Array.from({length:Math.min(5,queue.length)},task));
 return images;
}
