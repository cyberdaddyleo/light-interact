// 入门配比样本，用于学习按份量缩放。克数为净重，蛋液按去壳后的重量计。
export const pantry=edition.profile.pantry;
export const grams=(base,yield0,yield1)=>base*yield1/yield0;
export const label=(g,oz=false)=>{
 const value=oz?g/28.349523125:g;
 const places=oz?3:2;
 return Number(value.toFixed(places)).toString()+(oz?' oz':' g');
};
