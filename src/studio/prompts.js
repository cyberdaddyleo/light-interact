import {h, icon, btn, pop, notify} from './uix.js';
import {download} from './file.js';
import {promptTypes, makePrompt} from './prompt-data.js';

// Keep separate working copies while the library is open. Nothing is sent off device.
const sessions=new Map();
export function promptEntry({group,cat}){
 const type=promptTypes[group];
 const open=()=>openPrompt(group);
 const button=h('button',{
  class:'promptEntry promptTone'+group, type:'button', onclick:open,
  'aria-label':cat+'通用提示词', 'aria-haspopup':'dialog',
  data:{search:(cat+'通用提示词 AI 创作 生成 prompt').toLowerCase()}
 },h('span','promptArt',icon('idea'+group)),
   h('span','promptName',h('strong',{},cat+'通用提示词'),h('span',{},type.tagline)),
   h('span','promptOpen',icon('spark'),h('span',{},'使用提示词'),icon('right')));
 return button;
}

async function copyPrompt(view,copy){
 const text=view.value;
 try{
  await navigator.clipboard.writeText(text);
  if(!copy.isConnected||text!==view.value)return;
  copy.replaceChildren(icon('check'),h('span',{},'已复制'));
  notify('已复制完整提示词，粘贴给 AI 编程助手即可。');
 }catch{
  if(!view.isConnected)return;
  view.focus();
  view.select();
  view.setSelectionRange(0,view.value.length);
  notify('提示词已选中，请手动复制，或下载 TXT。',5000);
 }
}

function openPrompt(index){
 const type=promptTypes[index];
 const fields=[
  ['topic','创作主题',72],['audience','目标用户',44],['style','画面风格',72],
  ['focus',type.focusLabel,320]
 ];
 const example=Object.fromEntries(fields.map(([key])=>[key,type[key]]));
 const state=sessions.get(index)||{...example};
 sessions.set(index,state);
 const inputs={};
 const view=h('textarea',{class:'promptText',readOnly:true,spellcheck:false,'aria-label':'完整提示词'});
 const count=h('small');
 const copy=btn('复制提示词','copy',()=>copyPrompt(view,copy),'btn green');
 const save=btn('下载 TXT','save',()=>{
  download('\uFEFF'+view.value,type.name+'通用提示词.txt','text/plain;charset=utf-8');
 },'btn line');
 const reset=btn('恢复示例','retry',()=>{
  Object.assign(state,example);
  for(const key in inputs)inputs[key].value=state[key];
  update();
 },'plain');
 function update(){
  const custom=state.topic.trim()&&state.topic.trim()!==type.topic;
  inputs.focus.placeholder=custom?type.genericFocus:type.focus;
  view.value=makePrompt(index,state);
  view.scrollTop=0;
  count.textContent=Array.from(view.value).length+' 字';
  copy.replaceChildren(icon('copy'),h('span',{},'复制提示词'));
  reset.disabled=fields.every(([key])=>state[key]===example[key]);
 }
 const rows=fields.map(([key,label,maxLength])=>{
  const input=inputs[key]=h(key==='focus'?'textarea':'input',{
   value:state[key],placeholder:example[key],maxLength,autocomplete:'off',
   oninput:()=>{
    state[key]=input.value;
    // A new topic must not inherit the example's specific rules.
    if(key==='topic'&&[type.focus,type.genericFocus].includes(state.focus)){
     const generic=state.topic.trim()&&state.topic.trim()!==type.topic;
     inputs.focus.value=state.focus=generic?type.genericFocus:type.focus;
    }
    update();
   }
  });
  return h('label','promptField',h('span',{},label),input);
 });
 const panel=h('div','promptDialog',
  h('div','promptHint',icon('idea'+index),h('p',{},
   h('strong',{},'改好主题，复制给 AI 编程助手。'),
   '让 AI 生成 HTML，保存后用浏览器打开。')),
  h('div','promptColumns',
   h('div','promptForm',h('div','promptCaption',h('b',{},'我的创意'),reset),rows),
   h('div','promptPreview',h('div','promptCaption',h('b',{},'提示词预览'),count),view)
  ),
  h('div','promptActions',
   h('p',{},'生成的 HTML 可独立试玩，不能直接导入草稿或上传小站。'),
   h('div',{},save,copy))
 );
 update();
 pop(type.name+'通用提示词',panel,'promptWindow promptTone'+index);
}
