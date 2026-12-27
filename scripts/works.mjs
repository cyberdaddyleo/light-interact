// One source drives the live inspector, single-file HTML and native scene exports.
// Only the live inspector gets the section-jump helpers from preview.inc.js.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {bytes, text, json, resolve, bundle, pretty, fingerprint, safePath, escapeHtml} from './shared.mjs';

export function template(row) {
  const key = row.key;
  if (!/^[a-z][a-z0-9_]*$/.test(key)) throw Error('无效的作品代号');
  const meta = json('works/'+key+'/template.json');
  if (meta.key!==key || meta.base.key!==key || meta.base.format!=='huafang/1') {
    throw Error(key+' 的目录、作品或草稿版本不匹配');
  }
  return meta;
}
function factory(folder, live) {
  const js = bundle("export * from './play.js'", folder, {globalName:'work', minify:live});
  return 'export function make(edition){\n'+js+'\nreturn work;\n}\n';
}
export function register(key, source) {
  return bundle(source.replace('export function make','function make')+'\nregistry.'+key+'=make;');
}
export function inspector(key) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cyberdad-preview-'));
  try {
    const copy = path.join(temp, key);
    fs.cpSync(resolve('works',key,'game'), copy, {recursive:true});
    fs.appendFileSync(path.join(copy,'play.js'), text('works/'+key+'/preview.inc.js'));
    return register(key, factory(copy,true));
  } finally {
    fs.rmSync(temp,{recursive:true,force:true});
  }
}
export function nativeSource(row, meta) {
  const files = {};
  for (const file of ['.dy/dy.d.ts','cloud-progress.js','douyin-interact-bridge-sdk.js',
    'openplay.json','pointer-coordinates.js','safe-layout.js','scenes/detail.js',
    'scenes/feed.js','sound.js','stage.js']) files[file] = bytes('src/native/'+file);
  files['coat.js'] = bytes('src/studio/coat.js');
  files['loader.js'] = bytes('src/native/'+(row.lazy ? 'loader-lazy.js' : 'loader.js'));
  const original = {key:meta.key, title:meta.title, action:meta.base.action};
  const title = meta.title.replaceAll('\\','\\\\').replaceAll("'", "\\'").replace(/[\r\n]/g,' ');
  files['main.js'] = text('src/native/main.js')
    .replace('@@LOWER@@',String(row.lower)).replace('@@SCORE@@',String(row.score)).replace('@@TITLE@@',()=>title);
  files['index.html'] = text('src/native/index.html').replace('@@TITLE@@',()=>escapeHtml(meta.title));
  files['art.js'] = text('src/native/art.js').replace('@@ART@@',()=>pretty(meta.images));
  files['edition.js'] = text('src/native/edition.js').replace('@@ORIGINAL@@',()=>JSON.stringify(original));
  files['work.js'] = factory('works/'+meta.key+'/game',false);
  return Object.fromEntries(Object.keys(files).sort().map(file=>[file,files[file]]));
}
export function mediaNames(row,meta) {
  return [...new Set([...Object.values(meta.images), ...row.effects.map(x=>'assets/'+x+'.mp3')])].sort();
}
export function cachedPack(key,source,manifest) {
  const record = manifest[key];
  const how = '请运行 npm run repack -- '+key+'，随后重新构建。';
  if (!record || record.source!==fingerprint(source)) {
    throw Error(key+' 的玩法或原生入口已变化。'+how);
  }
  const files = {};
  for (const file of record.order) files[file] = bytes('native-cache/'+key+'/'+safePath(file));
  if (record.files!==fingerprint(files)) throw Error(key+' 的小站包缓存有变化。'+how);
  return files;
}
