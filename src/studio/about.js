import identity from './identity.json';
import { $, $$, h, icon, btn, notify, pop } from './uix.js';

export const productName=identity.brand+identity.mark+identity.product;
export const pageTitle=productName+' · 30 款边玩边改';
const {developer,email}=identity;

// Only an explicit click requests a clipboard write. File previews without a clipboard
// API can still select the complete email address and copy it manually.
async function copyEmail(link,button){
 try{
  if(!navigator.clipboard?.writeText)throw Error();
  await navigator.clipboard.writeText(email);
  button.replaceChildren(icon('check'),h('span',{},'已复制'));
  button.setAttribute('aria-label','已复制邮箱');
  setTimeout(()=>{
   if(!button.isConnected)return;
   button.replaceChildren(icon('copy'),h('span',{},'复制邮箱'));
   button.setAttribute('aria-label','复制邮箱');
  },1900);
 }catch{
  const range=document.createRange();
  range.selectNodeContents(link);
  const current=window.getSelection();
  current?.removeAllRanges();
  current?.addRange(range);
  notify('已选中邮箱，可用系统的复制功能。',4000);
 }
}
export function about(){
 const emailLink=h('a',{href:'mailto:'+email,class:'contactEmail'},email);
 const copy=btn('复制邮箱','copy',()=>copyEmail(emailLink,copy),'btn line');
 const contact=h('dl','credits',
  h('div','creditRow',h('dt',{},icon('person'),'开发者'),h('dd',{},developer)),
  h('div','creditRow addressRow',h('dt',{},icon('mail'),'商用许可授权'),h('dd',{},emailLink))
 );
 const head=h('div','identityHero',
  h('img',{src:$('.mast .robotMark').src,alt:'戴圆眼镜的小机器人抱着电脑写代码'}),
  h('div',{},h('strong',{},$('.mast .wordmark').cloneNode(true)),h('p',{},'30 款互动作品，边玩边改。')));
 pop('关于工作台',h('div','aboutBody',head,contact,
  h('details','usageTerms',h('summary',{},'非商业自用免费，商用须先获创作者授权'),h('div',{tabIndex:0},terms)),
  h('div','creditActions',copy,h('a',{href:'mailto:'+email,class:'btn green'},icon('mail'),'写邮件'))),'aboutWindow');
}
let terms='';
export function bindAbout(usage){
 terms=usage;
 for(const el of $$('[data-about]'))el.onclick=about;
}
