import { artwork } from './art.js';
export const images={};
// 棋盘、标题、首个场景先就绪。后续花园和收集卡在第一次需要时按张载入。
// 动画没有解码完时可显示已经载入的猫牌，首局不用等待整个猫册。
function fetchImage(id){
 return new Promise(resolve=>{
  const pic=new Image();
  pic.onload=()=>resolve(pic);
  pic.onerror=()=>{console.warn('图片未能载入',artwork[id]);resolve(null);};
  pic.src=artwork[id];
 });
}
function lazy(id){
 let started=false,pic=null;
 Object.defineProperty(images,id,{enumerable:true,get(){
  if(!started){started=true;fetchImage(id).then(v=>{pic=v;});}
  return pic;
 }});
}
export async function loadImages(){
 const ready=[];
 for(const id of Object.keys(artwork)){
  if(/^(pal|wave|wink|wheel|lily|fruit|dusk)/.test(id))lazy(id);
  else ready.push(fetchImage(id).then(v=>{images[id]=v;}));
 }
 await Promise.all(ready);
}
