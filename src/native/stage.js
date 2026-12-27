// 所有场景共用 480 × 960 的安全构图，背景延伸至实际屏幕边缘。
// 用同一变换绘制和命中，避免换机型、切换推荐流和详情后点偏。
export function stage(draw, audio) {
  let app, touch=null, buttons=[], dt=0, time=0, target=null, go=false;
  function press(x,y) {
    for(let n=buttons.length-1;n>=0;n--){
      const b=buttons[n];
      if(x>=b.x && y>=b.y && x<b.x+b.w && y<b.y+b.h) return n;
    }
    return -1;
  }
  function render(c){
    if(!app.box) return;
    const b=app.box;
    const scale=Math.min((b.right-b.left)/480,(b.bottom-b.top)/960);
    const x=(b.left+b.right)/2-240*scale, y=(b.top+b.bottom)/2-480*scale;
    target={x,y,scale};
    c.save();app.applyDesignTransform(c);c.translate(x,y);c.scale(scale,scale);
    c.lineJoin='round';c.lineCap='round';
    const bounds=app.viewport;
    const path=(fill,stroke,width)=>{
      if(fill){ c.fillStyle=fill;c.fill(); }
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    };
    buttons=[];
    draw({
      ctx:c, dt:dt,t:time,
      left:(bounds.left-x)/scale-1, top:(bounds.top-y)/scale-1,
      right:(bounds.right-x)/scale+1, bottom:(bounds.bottom-y)/scale+1,
      // 素材的原点是图片正中。可指定角度、透明度及图集中要画的格子。
      has(id){return !!app.images[id];},
      img(id,x,y,w,h=0,angle=0,alpha=1,frame=0,cols=1,rows=1) {
        const im=app.images[id];if(!im||alpha<=0||w<=0)return;
        const a=im.width/cols,b=im.height/rows;
        if(!h)h=w*b/a;
        const save=angle||alpha<1;
        if(save){c.save();if(alpha<1)c.globalAlpha*=alpha;if(angle){c.translate(x,y);c.rotate(angle);x=0;y=0;}}
        if(cols!==1||rows!==1)c.drawImage(im,a*(frame%cols),b*Math.floor(frame/cols),a,b,x-w/2,y-h/2,w,h);
        else c.drawImage(im,x-w/2,y-h/2,w,h);
        if(save)c.restore();
      },
      // 在任意画幅等比填满。fx/fy 决定裁掉哪一侧。px/py 可让背景里的桌面始终对准主角。
      photo(id,x,y,w,h,fx=.5,fy=.5,frame=0,cols=1,rows=1,zoom=1,alpha=1) {
        const im=app.images[id];if(!im||alpha<=0||w<=0||h<=0)return;
        const a=im.width/cols,b=im.height/rows;
        const s=Math.max(w/a,h/b)*Math.max(1,zoom),ow=w/s,oh=h/s;
        const px=a*(frame%cols)+(a-ow)*Math.max(0,Math.min(1,fx)),py=b*Math.floor(frame/cols)+(b-oh)*Math.max(0,Math.min(1,fy));
        if(alpha<1){c.save();c.globalAlpha*=alpha;}
        c.drawImage(im,px,py,ow,oh,x,y,w,h);
        if(alpha<1)c.restore();
      },
      bg(id='bg',fx=.5,fy=.5,zoom=1,alpha=1) {
        this.photo(id,this.left,this.top,this.right-this.left,this.bottom-this.top,fx,fy,0,1,1,zoom,alpha);
      },
      fill(color){ c.fillStyle=color;c.fillRect(this.left,this.top,this.right-this.left,this.bottom-this.top); },
      down(x,y,w,h){
        return !!touch && touch.x>=x && touch.y>=y && touch.x<x+w && touch.y<y+h;
      },
      // 有色轮廓字直接使用本地字体。高度与宽度同比缩放。
      ink(str,x,y,size,fill,line,stroke=5,drop=0,maxWidth=458,weight=900,align='center',shade=null) {
        str=String(str);c.font=weight+' '+size+'px '+app.font;
        const len=c.measureText(str).width;
        if(len>maxWidth&&maxWidth>0)c.font=weight+' '+(size*maxWidth/len)+'px '+app.font;
        c.textAlign=align;c.textBaseline='middle';
        if(line&&stroke>0){
          c.lineWidth=stroke;
          if(drop){c.strokeStyle=shade||line;c.strokeText(str,x,y+drop);}
          c.strokeStyle=line;c.strokeText(str,x,y);
        }
        if(weight>=800&&size>23){c.strokeStyle=fill;c.lineWidth=Math.max(.79,size*.039);c.strokeText(str,x,y);}
        c.fillStyle=fill;c.fillText(str,x,y);
      },
      // 中英文混排小段落。优先按空格折行，中文避免将标点留在行首。
      wrap(str,x,y,size,color,width,gap,weight=500,align='center',maxRows=12) {
        str=String(str);c.font=weight+' '+size+'px '+app.font;
        const lines=[];let s='';
        const split=str.match(/[a-zA-Z0-9’'.,%/+-]+|./g)||[];
        for(const t of split){
          if(s && c.measureText(s+t).width>width && !'，。：、！；？…》」”'.includes(t)){lines.push(s.trim());s='';}
          s+=t;
        }
        if(s.trim())lines.push(s.trim());
        const count=Math.min(lines.length,maxRows);
        for(let k=0;k<count;k++)this.text(lines[k],x,y+k*gap,size,color,weight,align,width);
        return count;
      },
      ellipse(x,y,rx,ry,color,rot=0){
        if(rx<=0||ry<=0)return;
        c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(rx,ry);
        c.beginPath();c.arc(0,0,1,0,Math.PI*2);path(color);c.restore();
      },
      ray(x,y,r,fill='#fff9bd',a=0,n=4,k=.27){
        const v=[];
        for(let i=0;i<n*2;i++){const t=i*Math.PI/n+a;const l=(i%2?k:1)*r;v.push([x+Math.sin(t)*l,y-Math.cos(t)*l]);}
        this.poly(v,fill);
      },
      fog(x,y,r,color){
        // 叠加低透明度的同心圆，避免移动端每帧新建渐变对象
        if(r<=0)return;
        c.save();c.globalAlpha*=.097;
        for(let i=14;i>0;i--)this.circle(x,y,r*i/14,color);
        c.restore();
      },
      get best(){return app.store.best;},
      record:app.store.recordBest, sound:audio.effect,
      enter(){go=true;},
      hit(x,y,w,h,cb){ buttons.push({x,y,w,h,cb}); },
      // 拖动中的指针绑定原控件，重绘后仍由该控件收尾，不会触发下面的按钮。
      drag(x,y,w,h,move){ buttons.push({x,y,w,h,move}); },
      text(str,x,y,size,color,weight=500,align='center',maxWidth=460) {
        str=String(str);
        c.font=weight+' '+size+'px '+app.font;
        const length=c.measureText(str).width;
        if(length>maxWidth && maxWidth>0) c.font=weight+' '+(size*maxWidth/length)+'px '+app.font;
        c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
      },
      rect(x,y,w,h,r,fill,stroke=null,width=2){
        r=Math.max(0,Math.min(w/2,h/2,r));
        c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
        c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);
        c.closePath();path(fill,stroke,width);
      },
      circle(x,y,r,fill,stroke=null,width=2){
        c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);path(fill,stroke,width);
      },
      line(x,y,X,Y,color,width=2){
        c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);path(null,color,width);
      },
      poly(points,fill,stroke=null,width=2){
        c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
        c.closePath();path(fill,stroke,width);
      }
    });
    dt=0;c.restore();
  }
  return {
    mount(host){app=host;time=host.store.elapsed||0;},
    unmount(){touch=null;app=null;buttons=[];},
    onLayout(){touch=null;},
    update(sec){dt=sec; time+=sec;app.store.elapsed=time;return true;},
    cancelPress(){touch=null;},
    render,
    onPointer(type,p,e){
      if(!target || !app.box) return;
      if(type==='pointercancel'){touch=null;return;}
      const x=(p.x-target.x)/target.scale,y=(p.y-target.y)/target.scale;
      const i=press(x,y);
      if(type==='pointerdown'){
        audio.retry();
        touch= i<0 || !app.isPointInteractive(p)?null:{id:e.pointerId,x,y,i,when:performance.now(),move:buttons[i].move};
        if(touch&&touch.move)touch.move(x,y,type);
        return;
      }
      if(!touch||touch.id!==e.pointerId)return;
      if(touch.move){
        touch.move(x,y,type);
        if(type==='pointerup')touch=null;
        return;
      }
      if(Math.hypot(touch.x-x,touch.y-y)>22 || !app.isPointInteractive(p)){touch=null;return;}
      if(type!=='pointerup')return;
      const old=touch;touch=null;
      if(old.i!==i || performance.now()-old.when>800)return;
      go=false;buttons[i].cb(x,y);
      if(go)return 'enter-detail';
      render(app.canvas.getContext('2d'));
    }
  };
}
