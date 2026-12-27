// Off-line hemisphere visibility at each vertex. No textures or paths are added to the GLB.
import fs from 'node:fs';
import {assemble,view,projectWorld} from './rig.js';
const S=704,directions=76;
function depth(tri,p,z,w,h){
 z.fill(-999);
 for(let a=0;a<tri.length;a+=3){
  let i=tri[a]*3,j=tri[a+1]*3,k=tri[a+2]*3;
  const x=p[i],y=p[i+1],u=p[i+2],X=p[j],Y=p[j+1],U=p[j+2],A=p[k],B=p[k+1],C=p[k+2];
  let x0=Math.max(Math.ceil(Math.min(x,X,A)),0),x1=Math.min(Math.floor(Math.max(x,X,A)),w-1);
  let y0=Math.max(Math.ceil(Math.min(y,Y,B)),0),y1=Math.min(Math.floor(Math.max(y,Y,B)),h-1);
  if(x1<x0||y1<y0)continue;
  const abx=X-x,aby=Y-y,acx=A-x,acy=B-y,det=abx*acy-aby*acx;
  if(Math.abs(det)<1e-6)continue;
  const dx0=acy/det,dy0=-acx/det,dx1=-aby/det,dy1=abx/det;
  for(let y2=y0;y2<=y1;y2++){
   let f0=(x0-x)*dx0+(y2-y)*dy0,f1=(x0-x)*dx1+(y2-y)*dy1;
   for(let x2=x0,l=y2*w+x0;x2<=x1;x2++,l++,f0+=dx0,f1+=dx1){
    if(f0<0||f1<0||f0+f1>1)continue;
    const d=u+(U-u)*f0+(C-u)*f1;
    if(d>z[l])z[l]=d;
   }
  }
 }
}
function bake(m){
 const {count:N,indices:tri,center}=m;
 const P=new Float32Array(3*N),W=new Float32Array(3*N),Nrm=new Float32Array(3*N),Z=new Float32Array(S*S);
 projectWorld(m,W,Nrm);
 const good=new Float32Array(N),all=new Float32Array(N);
 for(let ray=0;ray<directions;ray++){
  const {side:R,up:U,eye:E,scale:z}=view(m,ray*Math.PI*(3-Math.sqrt(5)),Math.asin(1-2*(ray+.5)/directions),.95,S,S);
  for(let i=0;i<N;i++){
    const j=3*i,x=W[j],y=W[j+1]-center,t=W[j+2];
    P[j]=z*(x*R[0]+t*R[2])+S*.5;
    P[j+1]=z*(x*U[0]+y*U[1]+t*U[2])+S*.5;
    P[j+2]=x*E[0]+y*E[1]+t*E[2];
  }
  depth(tri,P,Z,S,S);
  for(let i=0;i<N;i++){
    const j=i*3,r=Nrm[j]*E[0]+Nrm[j+1]*E[1]+Nrm[j+2]*E[2];
    if(r<=0)continue;
    const d=Z[Math.round(P[j])+S*Math.round(P[j+1])]-P[j+2];
    all[i]+=r;good[i]+=r*(d<.006+.004/(r+.08)?1:d<.026?.44:0);
  }
 }
 let v=good.map((x,i)=>x/Math.max(1,all[i]));
 const neighbors=new Uint32Array(N),totals=new Float32Array(N);
 for(let step=0;step<2;step++){
  totals.fill(0);neighbors.fill(0);
  for(let j=0;j<tri.length;j+=3){
   const a=tri[j],b=tri[j+1],c=tri[j+2];
   totals[a]+=v[b]+v[c];totals[b]+=v[a]+v[c];totals[c]+=v[a]+v[b];
   neighbors[a]+=2;neighbors[b]+=2;neighbors[c]+=2;
  }
  for(let i=0;i<N;i++)if(neighbors[i])v[i]=.53*v[i]+.47*totals[i]/neighbors[i];
 }
 const out=new Uint8Array(N);
 for(let i=0;i<N;i++)out[i]=Math.round(255*Math.max(0,Math.min(1,v[i])));
 return out;
}
fs.mkdirSync('assets/models/ao',{recursive:true});
for(const f of fs.readdirSync('assets/models/glb').filter(v=>v.endsWith('.glb')).sort()){
 if(process.argv.length>2&&!process.argv.slice(2).includes(f.slice(0,2)))continue;
 const start=performance.now();
 const clip=await assemble(new Uint8Array(fs.readFileSync('assets/models/glb/'+f)).buffer);
 const occlusion=bake(clip);
 fs.writeFileSync('assets/models/ao/'+f.slice(0,2)+'.bin',occlusion);
 console.log(f,clip.tracks,clip.parts.length,clip.count,(occlusion.reduce((a,b)=>a+b,0)/clip.count/255).toFixed(3),Math.round(performance.now()-start));
}
