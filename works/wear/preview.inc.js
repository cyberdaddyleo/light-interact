
function inspectSection(t,n,n2=0){
if(t){preset=n;weather=n2;look=wardrobe[preset][1][weather].split('').map(Number);mode='pick';}else{tab=n;}return 'detail';
}
export {inspectSection as focus};

export function locate(){return mode==='pick'?[1,preset]:[0,tab];}
