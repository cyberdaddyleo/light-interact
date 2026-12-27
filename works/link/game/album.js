// 同一列依次是从花房到游园夜色的四章。每只猫对应一个故事和一件贴身小物。
export const places=['bg','lily','fruit','dusk'];
export const names=edition.profile.names;
export const profiles=edition.profile.profiles;
export function garden(u,n){
 const bg=places[Math.floor(n/3)];
 u.bg(u.has(bg)?bg:'bg');
}
export function friend(u,i,x,y,z,feel=10,pure=false){
 const t=u.t;
 const anim=Math.min(1,Math.max(0,1-feel/1.1));
 const m=Math.sin(t*2+1.6+i*.238)*2.95;
 const q=Math.round(3+m),bob=pure?0:Math.cos(t*3.41+i*5)*2;
 const offset=pure?0:anim*(Math.abs(Math.sin(feel*Math.PI*2.7)))*20;
 const X=x+Math.sin(15*feel)*anim*2,Y=y+bob-offset;
 u.ellipse(x,y+.418*z,.33*z,.046*z,'#5f271b4e');
 const angle=pure?0:Math.sin(t*2.4)*.018+.056*anim*Math.sin(feel*12.7);
 if(!pure&&u.has('wave'+i))u.img('wave'+i,X,Y,z,z,angle,1,q,7,1);
 else u.img(u.has('pal'+i)?'pal'+i:'cat'+i,X,Y,z,z,angle);
 if(!pure&&feel<1.06){
  for(let j=0;j<4;j++){
   const a=feel*1.03+j*.88;
   if(a<0)continue;
   const v=1-feel/1.06;
   u.img('heart',x+z*(.27+.096*j)*((j%2)?1:-1)+Math.sin(9*a)*8,y-36-feel*(121+28*j),v*(29+10*j),0,.27*Math.sin(4*a),Math.min(1,v*2));
  }
 }
}
export function portrait(u,i,place,age,pure=false){
 const small=!pure;
 const dy=small?0:58;
 const base=['#ffe7b0','#d8f2db','#ffebc3','#f8daff'][Math.floor(i/3)];
 // 双层压花相纸和铆钉
 for(let k=0;k<3;k++){
  const x=16+5*k,y=65+dy+k*5;
  u.rect(x,y,480-2*x,735-k*10,39-k*3,['#8e4620','#f8ba57',base][k],k===2?'#fdf7cd':'#6c361c',k===2?3.4:1);
 }
 u.rect(40,89+dy,400,687,28,null,'#aa643c7a',2);
 for(const d of [-1,1]){
  const x=240+183*d;
  u.circle(x,105+dy,6,'#b8863d','#fff4b5',2);
  u.circle(x,760+dy,6,'#b8863d','#fff4b5',2);
  u.img('sprig',240+d*150,186+dy,80,0,d*.31);
 }
 u.img('lacquer',240,85+dy,285,83);
 u.ink('花房猫咪册   '+('0'+(i+1)).slice(-2),240,81+dy,26,'#fff5c2','#702612',3,2);
 u.ink(names[i],240,175+dy,50,'#803619','#fff8da',4,2,205);
 u.text(profiles[i][0],240,232+dy,23,'#7d482c',700);
 u.fog(240,408+dy,198,'#fffbe3b8');
 friend(u,i,240,409+dy,314,age,pure);
 const p=profiles[i];
 u.rect(89,588+dy,302,47,24,'#fff9e3','#d69450',1.8);
 u.text(place+'   /   '+p[2],240,610+dy,20,'#813614',800,'center',277);
 const split=p[1].indexOf('，')+1;
 u.text(p[1].slice(0,split),240,674+dy,24,'#512912',700,'center',365);
 u.text(p[1].slice(split),240,713+dy,24,'#512912',700,'center',365);
 if(pure){
  u.img('paw',240,900,61,0,-.146);
 }
}
