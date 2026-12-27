// Local checks. No browser, platform account or network is used.
import assert from 'node:assert/strict';
import {unzipSync} from 'fflate';
import {bytes,text,json,sha,filename,product,identity,catalog,samples,escapeHtml} from '../scripts/shared.mjs';
import {Store} from '../src/studio/package.js';
import {cleanEdition,spec} from '../src/studio/forms.js';
import {makePrompt,promptTypes} from '../src/studio/prompt-data.js';

const site = 'dist/web/';
const info = json(site+'index.json');
const web = text(site+'index.html');
const offline = bytes('dist/'+filename);
const resource = id => bytes(site+'res/'+id);
assert.equal(info.items.length,30);
assert.equal(info.usage,text('LICENSE'));
assert(info.usage.includes('商业使用') && info.usage.includes(identity.email));
assert.deepEqual(info.items.map(x=>x.key),catalog.map(x=>x.key));
assert.deepEqual([0,1,2,3,4].map(group=>info.items.filter(x=>x.group===group).length),[4,4,4,4,14]);
assert.equal(promptTypes.length,5);
for (const m of info.items) assert.equal(promptTypes[m.group].name,m.cat,m.key);
for (const index of [-1,promptTypes.length]) assert.throws(()=>makePrompt(index),RangeError);
const custom={topic:'跳岛观星夜',audience:'天文社新成员',style:'水彩剪纸星空',focus:'根据云量选择最佳观测时机'};
const promptDoc=text('docs/通用提示词.md');
for (const [i,type] of promptTypes.entries()) {
  const example=makePrompt(i);
  assert(promptDoc.includes(example),'请运行 npm run prompts，同步'+type.name+'提示词文档');
  assert.equal(makePrompt(i,{topic:' ',audience:'',style:' ',focus:''}),example);
  for (const part of [type.name,type.topic,type.audience,type.style,type.focus,...type.rules,'index.html','离线']) {
    assert(part && example.includes(part),type.name+' 默认提示词缺少 '+part);
  }
  const changed=makePrompt(i,{topic:custom.topic});
  assert(changed.includes(custom.topic) && changed.includes(type.genericFocus),type.name+' 未联动通用要求');
  assert(!changed.includes(type.topic) && !changed.includes(type.focus),type.name+' 换主题后仍有原示例');
  const edited=makePrompt(i,custom);
  for (const [key,value] of Object.entries(custom)) {
    assert(edited.includes(value) && !edited.includes(type[key]),type.name+' 未替换 '+key);
  }
  assert(web.includes(type.tagline) && offline.includes(type.tagline),type.name+' 提示词未完整打包');
}
console.log('通过五类通用提示词、主题切换、自定义字段和双版本打包检查。');
assert.equal(Object.keys(info.music).length,17);
assert.equal(web.includes('@@WORDMARK@@'),false);
for (const token of [escapeHtml(product),escapeHtml(identity.developer),'mailto:'+escapeHtml(identity.email),
    'class="robotMark"','class="studioFooter"','id="aboutLink"']) {
  assert(web.includes(token) && offline.includes(token),'缺少品牌信息 '+token);
}
assert(web.includes('<meta name="external-library"'));
for (const tag of ['<meta name="external-library"','<script src=','<link href="http','file:///','/Users/']) {
  assert(!offline.includes(tag),'意外的外部路径 '+tag);
}
assert(sha(resource(info.robot))===sha(bytes('branding/robot.png')));
const booth=resource(info.models).toString('utf8');
assert.equal((booth.match(/id="glb-/g)||[]).length,13);
assert(booth.includes('用作首屏贴纸') && booth.includes(bytes('branding/robot.png').toString('base64')));
let cursor=0;
for (const [id,type] of Object.entries(info.mime)) {
  assert.match(id,/^r[a-f0-9]{20}$/);
  const buf = resource(id);
  assert(type && buf.length && id==='r'+sha(buf).slice(0,20),id);
  const prefix='<script type="text/plain" id="'+id+'">';
  const start=offline.indexOf(prefix,cursor);
  assert(start>=0,'离线网页缺少 '+id);
  const begin=start+prefix.length;
  cursor=offline.indexOf('</script>',begin);
  assert(cursor>begin,id);
  assert(offline.subarray(begin,cursor).equals(Buffer.from(buf.toString('base64'))),id);
}
console.log('通过品牌、联系方式、手办及 '+Object.keys(info.mime).length+' 份内嵌资源的检查。');
const store = new Store(info, id=>new Uint8Array(resource(id)));
const str = input => Buffer.from(input).toString();
let count=0;
for (const m of info.items) {
  const edition=cleanEdition(m,structuredClone(m.base),info);
  const expected=structuredClone(edition);
  expected.title='晴天'+m.title;
  assert.equal(edition.key,m.key);
  assert(info.music[edition.bgm]);
  for(const name of Object.values(m.images)) assert(m.files.media[name],name);
  for (const ref of [m.thumb,m.play,...Object.values(m.refs),...Object.values(m.effects)]) assert(info.mime[ref]);
  const registry={};
  Function('registry',str(resource(m.play)))(registry);
  assert.equal(typeof registry[m.key],'function');
  assert.equal(typeof registry[m.key](structuredClone(edition)), 'object');
  count+=spec(m).all.length;
  for (const type of ['pack','source','html']) {
    const {blob,name}=await store.export(m,expected,{},type);
    assert(blob.size>10000,name);
    if(type==='html') {
      const page=await blob.text();
      assert(page.includes(info.usage.replaceAll('<','&lt;')));
      assert(page.includes('<title>'+expected.title+' · 离线试玩</title>'));
      assert(!page.includes('<script src=') && !page.includes('@@TITLE@@'));
      continue;
    }
    const files=unzipSync(new Uint8Array(await blob.arrayBuffer()));
    assert.equal(JSON.parse(str(files['assets/edition.json'])).title,expected.title);
    assert(files['fonts/NotoSansSC-Subset.ttf']?.length>1000);
    assert(files['assets/bgm.mp3']?.length>100);
    if (type==='pack') {
      assert.equal(JSON.parse(str(files['project.config.json'])).projectname,expected.title);
      assert(files['game.js'] && files['detail/game.js']);
    } else {
      assert.equal(str(files['LICENSE']),info.usage);
      assert(str(files['main.js']).includes(expected.title));
      assert(str(files['work.js']).includes('export function make(edition)'));
      assert(!str(files['work.js']).includes('function inspectSection'));
      assert(files['.dy/dy.d.ts'] && files['douyin-interact-bridge-sdk.js']);
    }
  }
}
for (const k of samples) {
  const m=info.items.find(i=>i.key===k);
  const sample=info.samples[k];
  assert.deepEqual(sample.draft,json('examples/'+k+'.json'));
  assert.equal(cleanEdition(m,sample.draft.edition,info).key,k);
}
console.log('通过 30 款作品、'+count+' 组编辑字段、5 份示例和 90 次单作品导出检查。');
