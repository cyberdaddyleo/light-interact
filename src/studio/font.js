// 本工具只支持随创作台附带的静态 Flowerhouse Hei，长 loca，无复合字形。
// 保留原字形编号和横向度量。仅打包当前作品需要的轮廓，重建 Unicode 索引与 SFNT 校验和。
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
function sum(t){let n=0;for(let i=0;i<t.length;i+=4)n=(n+((t[i]<<24)|(t[i+1]<<16)|(t[i+2]<<8)|t[i+3]))>>>0;return n;}
const pow2=n=>1<<Math.floor(Math.log2(n));
function cmap(groups){
 const bmp=groups.filter(v=>v[0]<65535).map(([lo,hi,g])=>[lo,Math.min(hi,65534),g]);bmp.push([65535,65535,0]);
 const n=bmp.length,size=16+8*n,z=20+size,large=16+groups.length*12,b=new Uint8Array(z+large),v=view(b);
 if(size>65535)throw Error('字形数量异常');
 const w=(i,n)=>v.setUint16(i,n),d=(i,n)=>v.setUint32(i,n);
 w(0,0);w(2,2);w(4,3);w(6,1);d(8,20);w(12,3);w(14,10);d(16,z);
 w(20,4);w(22,size);w(26,n*2);w(28,pow2(n)*2);w(30,Math.log2(pow2(n)));w(32,n*2-pow2(n)*2);
 bmp.forEach(([lo,hi,g],j)=>{w(34+2*j,hi);w(36+2*n+2*j,lo);w(36+4*n+2*j,g-lo);});
 w(z,12);d(z+4,large);d(z+12,groups.length);
 groups.forEach(([lo,hi,g],i)=>{const j=z+16+12*i;d(j,lo);d(j+4,hi);d(j+8,g);});
 return b;
}
export function subset(raw,meta,letters){
 const chars=new Set([...letters].map(x=>x.codePointAt(0))),missing=[],keep=new Set([0]),groups=[];
 for(const code of Array.from(chars).sort((a,b)=>a-b)){
  if(code<32||code===0xFEFF||code===0xFE0F)continue;
  const g=meta[0][code];if(!g){missing.push(String.fromCodePoint(code));continue;}
  keep.add(g);
  const last=groups[groups.length-1];
  if(last&&code===last[1]+1&&g===last[2]+(code-last[0]))last[1]=code;
  else groups.push([code,code,g]);
 }
 if(missing.length)throw Error('小站字库暂不支持「'+missing.slice(0,8).join('')+'」，请换成常用字或中文标点');
 const v=view(raw),n=v.getUint16(4),dir=12+n*16,tab={};
 for(let i=12;i<dir;i+=16){const tag=String.fromCharCode(...raw.subarray(i,i+4)),start=v.getUint32(i+8),len=v.getUint32(i+12);tab[tag]=raw.subarray(start,start+len);}
 const m=view(tab.maxp).getUint16(4),loc=view(tab.loca);
 if(view(tab.head).getInt16(50)!==1||Object.keys(meta[1]).length)throw Error('请使用配套字库');
 const glyph=new Uint8Array(tab.glyf.length+4),newLoc=new Uint8Array((m+1)*4),lv=view(newLoc);let pos=0;
 for(let i=0;i<m;i++){
  lv.setUint32(i*4,pos);
  if(keep.has(i)){
   const start=loc.getUint32(i*4),end=loc.getUint32(i*4+4);
   glyph.set(tab.glyf.subarray(start,end),pos);pos+=end-start;
  }
 }
 lv.setUint32(4*m,pos);
 tab.glyf=glyph.subarray(0,pos);tab.loca=newLoc;tab.cmap=cmap(groups);tab.head=tab.head.slice();
 view(tab.head).setUint32(8,0);
 const align=n=>(n+3)&~3,len=dir+Object.values(tab).reduce((sum,t)=>sum+align(t.length),0);
 const out=new Uint8Array(len),dt=view(out);out.set(raw.subarray(0,dir));let offset=dir,head=0;
 for(let i=12;i<dir;i+=16){
  const tag=String.fromCharCode(...raw.subarray(i,i+4)),t=tab[tag];
  if(tag==='head')head=offset;
  dt.setUint32(i+4,sum(t));dt.setUint32(i+8,offset);dt.setUint32(i+12,t.length);
  out.set(t,offset);offset+=align(t.length);
 }
 dt.setUint32(head+8,(0xb1b0afba-sum(out))>>>0);
 return out;
}
