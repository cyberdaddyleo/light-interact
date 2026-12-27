// 教学用匀速圆轨道和北半球常见示意朝向，忽略月食、距离变化和地平坐标旋转。
// 约 29.5 天为一个朔望月。资料出处见随附说明中的 NASA Moon Phases。
export const names=edition.profile.names;
export const notes=edition.profile.notes;
export const tasks=edition.profile.tasks;
export const mod=i=>(i%8+8)%8;
export function phase(i){const theta=i*Math.PI/4;return {lit:Math.round(50*(1-Math.cos(theta))),days:(29.5*i/8).toFixed(1),theta};}
export function position(i){const a=i*Math.PI/4;return [207+156*Math.cos(a),309-156*Math.sin(a)];}
