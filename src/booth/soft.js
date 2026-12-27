// Software rasterizer for devices without WebGL 2 and transparent high-resolution stills.
import {projectWorld} from './rig.js';
const srgb=new Float32Array(4097);
for(let i=0;i<srgb.length;i++)srgb[i]=255*(i<=12?12.92*i/4096:1.055*Math.pow(i/4096,1/2.4)-.055);
function gamma(v){return srgb[v>1?4096:v<=0?0:v*4096|0];}
const sat=v=>v>1?1:v<0?0:v;
export function cache(m){
 const vec=()=>new Float32Array(m.count*3);
 return {pos:vec(),rgb:vec(),world:vec(),normal:vec(),width:0,height:0};
}
export function light(m,v,mode,t){
 const {world:W,normal:N,pos:P,rgb:B}=t;
 projectWorld(m,W,N);
 const {count,props:A,color:C}=m;
 const {side:R,up:T,eye:U,width:w,height:h,center,scale}=v;
 for(let i=0,j=0,k=0;i<count;i++,j+=3,k+=4){
   const x=W[j],y=W[j+1]-center,z=W[j+2];
   P[j]=(x*R[0]+z*R[2])*scale+w*.5;
   P[j+1]=-(x*T[0]+y*T[1]+z*T[2])*scale+h*.5;
   P[j+2]=x*U[0]+y*U[1]+z*U[2];
   const a=N[j],b=N[j+1],c=N[j+2];
   const X=R[0]*a+R[2]*c,Y=T[0]*a+T[1]*b+T[2]*c,Z=U[0]*a+U[1]*b+U[2]*c;
   if(mode===2){B[j]=127.5*(X+1);B[j+1]=127.5*(Y+1);B[j+2]=127.5*(Z+1);continue;}
   const r=mode===1?.67:A[k],metal=mode===1?0:A[k+1],em=mode===1?0:A[k+2];
   const ao=.30+.70*A[k+3];
   const main=sat(-X*.50+Y*.678+Z*.54);
   const fill=sat(X*.711+Y*.131+Z*.689);
   const bounce=sat(X*.30-Y*.84+Z*.456);
   const rim=sat(X*.44+Y*.39-Z*.81);
   const gloss=1-r,side=1-sat(Z),edge=side*side*side;
   const face=sat(-X*.282+Y*.389+Z*.877);
   let broad=face*face;broad*=broad;broad*=broad;
   let sharp=broad*broad;sharp*=sharp;
   const gloss2=gloss*gloss,high=sharp*sharp;
   const flash=(.075*broad+.56*gloss2*sharp+.32*gloss2*high)*(1+metal*.65);
   const fleck=sat(.516*X+.28*Y+.81*Z);
   let dot=fleck*fleck;dot*=dot;dot*=dot;dot*=dot;dot*=dot;
   const sheen=flash+.18*dot*gloss2+.025*edge+.2*edge*sat(Y+.08)+.8*rim*rim;
   const common=.397+.10*Y+.26*fill;
   const shade=ao*(1-.32*metal),lamp=(.11+.89*ao)*sheen;
   const paint=mode===1?.84:C[j],green=mode===1?.807:C[j+1],blue=mode===1?.705:C[j+2];
   B[j]=gamma(paint*(shade*(common+.68*main+.26*bounce)+em)+lamp*(1-metal+metal*paint));
   B[j+1]=gamma(green*(shade*(common+.64*main+.16*bounce)+em)+lamp*(.977-metal*.977+metal*green));
   B[j+2]=gamma(blue*(shade*(common+.60*main+.14*bounce+.07*fill)+em)+lamp*(.958-metal*.958+metal*blue));
 }
 return t;
}
export function raster(m,v,t,out){
 const {pos:p,rgb:C}=t,{indices:tri}=m,{width:w,height:h}=v;
 if(t.width!==w||t.height!==h){
   t.width=w;t.height=h;t.z=new Float32Array(w*h);
 }
 const z=t.z;z.fill(-100);out.fill(0);
 for(let a=0;a<tri.length;a+=3){
   const i=tri[a]*3,j=tri[a+1]*3,k=tri[a+2]*3;
   const x=p[i]-.5,y=p[i+1]-.5,u=p[i+2],X=p[j]-.5,Y=p[j+1]-.5,U=p[j+2],A=p[k]-.5,B=p[k+1]-.5,D=p[k+2];
   const x0=Math.max(Math.ceil(Math.min(x,X,A)),0),x1=Math.min(Math.floor(Math.max(x,X,A)),w-1);
   const y0=Math.max(Math.ceil(Math.min(y,Y,B)),0),y1=Math.min(Math.floor(Math.max(y,Y,B)),h-1);
   if(x1<x0||y1<y0)continue;
   const abx=X-x,aby=Y-y,acx=A-x,acy=B-y,det=abx*acy-aby*acx;
   if(Math.abs(det)<.000001)continue;
   const dx0=acy/det,dy0=-acx/det,dx1=-aby/det,dy1=abx/det;
   for(let y2=y0;y2<=y1;y2++){
     let f0=(x0-x)*dx0+(y2-y)*dy0,f1=(x0-x)*dx1+(y2-y)*dy1;
     for(let x2=x0,l=y2*w+x0;x2<=x1;x2++,l++,f0+=dx0,f1+=dx1){
       if(f0<-.000001||f1<-.000001||f0+f1>1.000001)continue;
       const d=u+(U-u)*f0+(D-u)*f1;
       if(d<=z[l])continue;
       z[l]=d;
       const idx=l<<2,f=1-f0-f1;
       out[idx]=C[i]*f+C[j]*f0+C[k]*f1;
       out[idx+1]=C[i+1]*f+C[j+1]*f0+C[k+1]*f1;
       out[idx+2]=C[i+2]*f+C[j+2]*f0+C[k+2]*f1;
       out[idx+3]=255;
     }
   }
 }
 return out;
}
