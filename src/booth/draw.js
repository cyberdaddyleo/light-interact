import {light,cache,raster} from './soft.js';
import {view} from './rig.js';
// Lighting is shared by the GPU display, the CPU display and the transparent export.
const vertex=`#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 rgb;
uniform vec2 size;
out vec3 colored;
void main(){
  gl_Position=vec4(p.x*2.0/size.x-1.0,1.0-p.y*2.0/size.y,-p.z*0.18,1.0);
  colored=rgb/255.0;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 colored;
out vec4 color;
void main(){color=vec4(colored,1.0);}`;
function hardware(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)throw Error('GL off');
 const prog=gl.createProgram();
 for(const [id,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(id);gl.shaderSource(shader,code);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(prog,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const size=gl.getUniformLocation(prog,'size');
 const dynamic=[gl.createBuffer(),gl.createBuffer()],fixed=gl.createBuffer();
 let current=null;
 return {
   gpu:true,
   paint(m,v,t){
    if(m!==current){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,fixed);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);
      for(let i=0;i<2;i++){
        gl.bindBuffer(gl.ARRAY_BUFFER,dynamic[i]);
        gl.bufferData(gl.ARRAY_BUFFER,m.count*12,gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0);
      }
      current=m;
    }
    gl.viewport(0,0,v.width,v.height);gl.uniform2f(size,v.width,v.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(let i=0;i<2;i++){
      gl.bindBuffer(gl.ARRAY_BUFFER,dynamic[i]);gl.bufferSubData(gl.ARRAY_BUFFER,0,i?t.rgb:t.pos);
    }
    gl.drawElements(gl.TRIANGLES,m.indices.length,gl.UNSIGNED_INT,0);
   }
 };
}
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 let img;
 return {gpu:false,paint(m,v,t){
   if(!img||img.width!==v.width||img.height!==v.height)img=ctx.createImageData(v.width,v.height);
   raster(m,v,t,img.data);ctx.putImageData(img,0,0);
 }};
}
export function buildView(element,still=false){
 let canvas,driver,scratch,subject;
 function attach(force=false){
   canvas=document.createElement('canvas');
   try{
     if(force)throw Error('software');
     driver=hardware(canvas);
     canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();attach(true);element.dispatchEvent(new Event('refresh'));},{once:true});
   }catch{
     canvas=document.createElement('canvas');driver=software(canvas);
   }
   element.replaceChildren(canvas);
 }
 attach(still);
 return {
  get gpu(){return driver.gpu;},
  render(model,camera,w,h,style){
   if(subject!==model){scratch=cache(model);subject=model;}
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const v=view(model,camera.yaw,camera.tilt,camera.zoom,w,h);
   light(model,v,style,scratch);driver.paint(model,v,scratch);
   return v;
  }
 };
}
export function photograph(model,camera,style){
 const c=document.createElement('canvas'),im=document.createElement('canvas');
 const render=software(im),w=2400;
 im.width=im.height=w;
 const v=view(model,camera.yaw,camera.tilt,Math.min(camera.zoom,1.01),w,w),t=cache(model);
 light(model,v,style,t);render.paint(model,v,t);
 c.width=c.height=1200;
 const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,1200,1200);
 im.width=im.height=1;return c;
}
