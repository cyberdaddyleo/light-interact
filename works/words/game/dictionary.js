// 按故事图分组。坐标为图中的相对位置，换插画时只需重新标记这里。
// 英文、词义、位置、光圈半径、例句留白、译句。
export const places=edition.profile.places;
export const pictures=edition.profile.pictures;
export const all=pictures.flat();
export function options(id,replay){
 const pos=([1,2,0,2,0,1,2,0,2,1,0,2,1,2,0,1,2,1,0,1,2,0,2,1][id]+(replay?2:0))%3;
 const a=[(id+7)%24,(id+15)%24];
 a.splice(pos,0,id);return a;
}
