// Keep one transform per animated pivot. The source GLB is never edited.
import {GLTFLoader,AnimationMixer,Matrix3,Matrix4,Vector3} from './vendor.js';
export async function assemble(buffer,ao=null) {
 const data=await new GLTFLoader().parseAsync(buffer,'');
 const {scene,animations:[clip]}=data;
 const mixer=new AnimationMixer(scene);
 mixer.clipAction(clip).play();
 const pose=seconds=>{mixer.setTime(seconds);scene.updateMatrixWorld(true);};
 pose(0);
 const parts=[],map=new Map(),pivots=new Set(clip.tracks.map(t=>t.name.split('.')[0]));
 let count=0,nindices=0;
 scene.traverse(obj=>{
   if(!obj.isMesh)return;
   let root=obj;
   while(root.parent&&!pivots.has(root.name))root=root.parent;
   if(!map.has(root)){
    const entry={node:root,objects:[],vertices:0,indexCount:0};
    parts.push(entry);map.set(root,entry);
   }
   const group=map.get(root),geo=obj.geometry;
   group.objects.push(obj);group.vertices+=geo.attributes.position.count;
   group.indexCount+=geo.index.count;
   count+=geo.attributes.position.count;nindices+=geo.index.count;
 });
 if(ao&&ao.length!==count)throw new Error('着色表长度与顶点不一致');
 const pos=new Float32Array(3*count),normal=new Float32Array(3*count),color=new Float32Array(3*count),
       props=new Float32Array(4*count),indices=new Uint32Array(nindices);
 let i=0,at=0,highest=0,lowest=Infinity;
 const p=new Vector3(),n=new Vector3(),rel=new Matrix4(),nm=new Matrix3(),wp=new Vector3();
 for(const g of parts){
   g.start=i;g.indexStart=at;
   const inv=g.node.matrixWorld.clone().invert();
   for(const m of g.objects){
     const {color:tint,roughness:r,metalness:metal,emissive:light}=m.material;
     const {position,normal:dir,color:v}=m.geometry.attributes;
     rel.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(rel);
     for(const index of m.geometry.index.array)indices[at++]=i+index;
     for(let j=0;j<position.count;j++,i++){
       p.fromBufferAttribute(position,j).applyMatrix4(rel);p.toArray(pos,i*3);
       wp.copy(p).applyMatrix4(g.node.matrixWorld);
       highest=Math.max(highest,wp.y);lowest=Math.min(lowest,wp.y);
       n.fromBufferAttribute(dir,j).applyNormalMatrix(nm);n.toArray(normal,i*3);
       color[3*i]=tint.r*(v?v.getX(j):1);
       color[3*i+1]=tint.g*(v?v.getY(j):1);
       color[3*i+2]=tint.b*(v?v.getZ(j):1);
       props[4*i]=r;props[4*i+1]=metal;
       props[4*i+2]=Math.max(light.r,light.g,light.b);
       props[4*i+3]=ao?ao[i]/255:1;
     }
   }
   delete g.objects;
   g.normalMatrix=new Matrix3();
 }
 return {pose,parts,count,pos,normal,color,props,indices,highest,lowest,
  center:(highest+lowest)*.5,seconds:clip.duration,big:clip.name==='Turntable',tracks:clip.tracks.length};
}
export function view(model,azimuth,elevation,zoom,width,height){
 const c=Math.cos(azimuth),s=Math.sin(azimuth),u=Math.cos(elevation),v=Math.sin(elevation);
 // Rows are the horizontal, up and view directions in model space.
 const side=[c,0,-s],up=[-s*v,u,-c*v],eye=[s*u,v,c*u];
 const scale=zoom*Math.min(width,height)/(model.big?4.7:3.62);
 return {side,up,eye,scale,center:model.center,width,height};
}
export function projectWorld(model,world,normals) {
 const {parts,pos,normal}=model;
 for(const g of parts){
   const e=g.node.matrixWorld.elements,b=g.normalMatrix.getNormalMatrix(g.node.matrixWorld).elements;
   for(let i=3*g.start,end=i+3*g.vertices;i<end;i+=3){
     const x=pos[i],y=pos[i+1],z=pos[i+2];
     world[i]=x*e[0]+y*e[4]+z*e[8]+e[12];
     world[i+1]=x*e[1]+y*e[5]+z*e[9]+e[13];
     world[i+2]=x*e[2]+y*e[6]+z*e[10]+e[14];
     const a=normal[i],d=normal[i+1],f=normal[i+2];
     let X=a*b[0]+d*b[3]+f*b[6],Y=a*b[1]+d*b[4]+f*b[7],Z=a*b[2]+d*b[5]+f*b[8];
     const l=1/Math.sqrt(X*X+Y*Y+Z*Z+.0000001);
     normals[i]=X*l;normals[i+1]=Y*l;normals[i+2]=Z*l;
   }
 }
}
