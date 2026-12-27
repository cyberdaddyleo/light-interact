// 第一个位置是头饰，然后是上装、下装（含配鞋）和包袋。每位都在 0 到 4 之间。
export const tabs=['发型','上装','下装','配包'];
export const layers=['hair','coat','base','bag'];
export const pieces=edition.profile.pieces;
export const colours=edition.profile.colours;
export const advice=edition.profile.advice;
export const wardrobe=edition.profile.wardrobe;
export const conditions=edition.profile.conditions;
export function outfitName(a){
 for(const [name,sets] of wardrobe)if(sets.includes(a.join('')))return name;
 return ['山茶','夜蓝','紫藤','薄荷','莓果'][a[1]]+['回廊','剪影','花信','漫步','球拍'][a[2]];
}
export function id(a){return a.map(i=>i+1).join('');}
