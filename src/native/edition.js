import {mountEdition} from './coat.js';
import {make} from './work.js';
import {images} from './loader.js';
import {audio,adjust} from './sound.js';
const original=@@ORIGINAL@@;
let instance;
export async function prepareEdition(){
 // 本地配置文件与图像一起打包。无需联网，不读取外部地址。
 const r=await fetch('assets/edition.json');
 const edition=await r.json();
 if(edition.format!=='huafang/1'||edition.key!==original.key)throw new Error('作品与模板不匹配');
 if(edition.sticker)await new Promise(ok=>{
  const pic=new Image();pic.onload=()=>{images.mascot=pic;ok();};
  pic.onerror=()=>{console.warn('无法载入手办贴纸');ok();};
  pic.src='assets/mascot.png';
 });
 adjust(edition.volume,edition.effects);
 instance=mountEdition(edition,make,original);
 console.info('[花房] 本地作品已就绪',edition.title);
}
export function paint(u,feed){if(feed)instance.feed(u);else instance.detail(u);}
