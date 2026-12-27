import './build.mjs';
import {promptTypes,makePrompt} from '../src/studio/prompt-data.js';
import {zipSync} from 'fflate';
import {filename,product,bytes,text,json,samples,save,brand,bundle} from './shared.mjs';

const release=product+'-30款离线创作包';
const files={};
files[filename]=bytes('dist/'+filename);
files['使用许可.txt']=bytes('LICENSE');
files['先读我.txt']=Buffer.from('\uFEFF'+brand(text('docs/使用说明.txt'),false).replace(/\r?\n/g,'\r\n'));
for(const f of ['OFL-NotoSansSC.txt','Three-MIT.txt']) files['第三方许可/'+f]=bytes('third-party/'+f);
for(const [i,type] of promptTypes.entries()) {
  files['通用提示词/'+type.name+'通用提示词.txt']=Buffer.from('\uFEFF'+makePrompt(i));
}
for(const k of samples) {
  const entry=json('works/'+k+'/template.json');
  const title=json('examples/'+k+'.json').edition.title.replace(/[<>:"/\\|?*\x00-\x1F]/g,'');
  files['示例草稿/'+entry.id+'-'+title+'.json']=bytes('examples/'+k+'.json');
}
const entries=Object.fromEntries(Object.entries(files).map(([file,data])=>[release+'/'+file,data]));
const zip=zipSync(entries,{level:6,mtime:new Date(2021,0,1)});
save('dist/'+release+'.zip',zip);
console.log('已生成 dist/'+release+'.zip');

// Optional index for the separate editable art archive. No Blender assets are needed to run the studio.
const manifest = JSON.stringify(json('src/materials/manifest.json')).replaceAll('<','\\u003c');
const index = brand(text('src/materials/index.html'))
  .replace('@@DATA@@',()=>manifest)
  .replace('@@JS@@',()=>bundle(text('src/materials/index.js'),'src/materials'));
save('dist/materials/00-打开素材库.html',index);
save('dist/materials/使用许可.txt',bytes('LICENSE'));
save('dist/materials/07-索引图/开发机器人.png',bytes('branding/robot.png'));
