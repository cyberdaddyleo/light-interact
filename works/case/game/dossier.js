// 照片格 0–3 属于 A，4–7 属于 B。把口供和可验证的客观观察分别写出。
export const evidence=edition.profile.evidence;
export const questions=edition.profile.questions;
export function resolve(answers){
 if(answers[0]!==edition.profile.answers[0])return 0;
 if(answers[1]!==edition.profile.answers[1])return 1;
 if(answers[2]!==edition.profile.answers[2])return 2;
 return 3;
}
export const endings=edition.profile.endings;
