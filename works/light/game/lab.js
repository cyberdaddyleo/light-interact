// 世界坐标以右为 0°，逆时针为正。灯的角度是从镜心看向光源的方位。
// 所有实验保证光源始终处于镜面正面。实际入射方向与光源方位相反。
export const labs=edition.profile.labs;
export const test=edition.profile.test;
export function optics(source,tilt){
 const normal=90+tilt;
 const out=2*normal-source;
 return {source,normal,out,incidence:Math.abs(source-normal),reflection:Math.abs(out-normal)};
}
export function goal(i){return optics(labs[i][0],labs[i][2]).out;}
