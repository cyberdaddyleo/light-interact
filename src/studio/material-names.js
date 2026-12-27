const titles={
 bg:'背景',logo:'标题图',title:'标题图',atlas:'场景插图',cards:'岗位插图',book:'故事插图',pastries:'烘焙插图',token:'金币',star:'星星',heart:'爱心',paw:'爪印',jade:'主按钮',cherry:'木质棋盘',lacquer:'标签底板',sprig:'装饰枝叶',dusk:'暮色花园',lily:'铃兰花园',fruit:'果实花园',bee:'蜜蜂',postcard:'旅行明信片',astrolabe:'星盘',mirror:'镜面',emitter:'光源',target:'目标',pot:'花盆',earth:'地球',sun:'太阳'
};
const short={dish:'寿司',guest:'客人',room:'房间',cat:'猫咪棋子',pal:'角色立绘',wink:'眨眼棋子',wave:'招手动画',wheel:'转台动画',fl:'花朵',f:'花朵',p:'宠物',m:'月相',r:'藏品',bag:'包袋',coat:'上装',base:'下装',hair:'发型',slice:'披萨',tint:'色彩小景'};
export function assetLabel(id){
 if(titles[id])return titles[id];
 if(/^[A-E]$/.test(id))return '分镜 '+id;
 const arr=id.match(/^([a-z]+)(\d+)$/);
 if(!arr||!short[arr[1]])return id;
 return short[arr[1]]+' '+(arr[1]==='slice'?+arr[2]:Number(arr[2])+1);
}
export function gridOf(id){
 if(/^(atlas|cards|book|[A-E])$/.test(id))return [2,2];
 if(id==='pastries')return [2,3];
 if(/^wheel\d/.test(id))return [4,2];
 if(/^wave\d/.test(id))return [7,1];
 return [1,1];
}
