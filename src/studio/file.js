// 读写完全在本地。ZIP 使用 UTF-8 文件名，支持没有 CompressionStream 的浏览器。
export const utf8=new TextEncoder(),decode=new TextDecoder();
export function jsonText(x){return JSON.stringify(x).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
export const clone=obj=>JSON.parse(JSON.stringify(obj));
export const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function fileName(n){return n.replace(/[<>:"/\\|?*\x00-\x1F]/g,'').trim().replace(/[.\s]+$/,'').slice(0,55)||'互动作品';}
export function download(b,name,type='application/octet-stream'){
 const file=b instanceof Blob?b:new Blob([b],{type});
 if(!file.size)throw Error('此文件没有内容，请重新导出');
 const url=URL.createObjectURL(file),link=document.createElement('a');
 link.download=name;link.href=url;document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),120000);
}
export function unbase(s){
 const data=atob(s),buf=new Uint8Array(data.length);
 for(let i=0;i<buf.length;i++)buf[i]=data.charCodeAt(i);return buf;
}
export function b64(b){
 const pieces=[];for(let i=0;i<b.length;i+=24576)pieces.push(btoa(String.fromCharCode(...b.subarray(i,i+24576))));
 return pieces.join('');
}
export const bytesOf=uri=>unbase(uri.slice(uri.indexOf(',')+1));
export const textId=id=>document.getElementById(id).textContent;
export function dataURL(b,type){return 'data:'+type+';base64,'+b64(b);}
export function mime(file){
 return ({jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg',ttf:'font/ttf',html:'text/html',js:'text/javascript',json:'application/json',txt:'text/plain'})[file.split('.').pop()]||'application/octet-stream';
}
export function loadPic(src){
 return new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=()=>no(Error('图片读取失败，请使用 PNG 或 JPG'));img.src=src;});
}
export function blobOf(c,type='image/png',quality=.94){
 return new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(Error('导出图片失败，请换用电脑浏览器')),type,quality));
}
const table=Uint32Array.from({length:256},(_,i)=>{let n=i;for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n;});
export function crc(bytes){
 let n=-1;for(let i=0;i<bytes.length;i++)n=table[(n^bytes[i])&255]^(n>>>8);return (n^-1)>>>0;
}
async function pack(b){
 if(typeof CompressionStream==='undefined')return b;
 try{
  const stream=new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const arr=new Uint8Array(await new Response(stream).arrayBuffer());
  return arr.length<b.length?arr:b;
 }catch{return b;}
}
function header(len){
 const b=new Uint8Array(len);let i=0;
 return {b,w(...items){for(const n of items){b[i++]=n&255;b[i++]=n>>>8&255;}return this;},d(...items){for(const n of items)this.w(n,n>>>16);return this;}};
}
export async function zip(files){
 const chunks=[],central=[];let pos=0,cs=0,count=0;const seen=new Set();
 const dt=new Date(),time=(dt.getHours()<<11)|(dt.getMinutes()<<5)|(dt.getSeconds()>>>1),day=((Math.max(dt.getFullYear(),1980)-1980)<<9)|(dt.getMonth()+1<<5)|dt.getDate();
 for(const [filename,value] of Object.entries(files)){
  if(!filename||filename.includes('..')||filename[0]==='/'||/[\\:\0]/.test(filename)||seen.has(filename))throw Error('项目内文件路径无效');
  seen.add(filename);
  const name=utf8.encode(filename),b=typeof value==='string'?utf8.encode(value):value;
  if(!b?.length)throw Error('缺少文件 '+filename);
  const sum=crc(b),z=/\.(png|jpg|mp3|jpeg|zip)$/i.test(filename)?b:await pack(b),method=z===b?0:8;
  const head=header(30).d(0x04034b50).w(20,2048,method,time,day).d(sum,z.length,b.length).w(name.length,0).b;
  const c=header(46).d(0x02014b50).w(20,20,2048,method,time,day).d(sum,z.length,b.length).w(name.length,0,0,0,0).d(0,pos).b;
  chunks.push(head,name,z);central.push(c,name);pos+=30+name.length+z.length;cs+=46+name.length;count++;
 }
 const end=header(22).d(0x06054b50).w(0,0,count,count).d(cs,pos).w(0).b;
 return new Blob([...chunks,...central,end],{type:'application/zip'});
}
