import {data as d} from './content.js';
import {S,report} from './score.js';
import {activity} from './activity.js';
import {showResults,poster} from './results.js';
// 原生版在完成页可全屏展示纪念卡。离线展厅也可用下面的绘制函数直接导出高清图。
export function canExport(){return S.phase==='result'||S.phase==='poster'||S.phase==='review';}
export function drawCard(u){if(canExport())poster(u,report(),false);}
export function paint(u,feed){
 if(!feed&&canExport())showResults(u);
 else activity(u,feed);
}
