// Optional. Only changes to native logic require the local Douyin CLI.
// Neither this script nor the build script signs in, uploads, or publishes anything.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {unzipSync} from 'fflate';
import {catalog,bytes,json,pretty,fingerprint,save,resolve,license,assetFile,safePath} from './shared.mjs';
import {template,nativeSource,mediaNames} from './works.mjs';
import {subset} from '../src/studio/font.js';

const dict = json('native-cache/manifest.json');
const desired = new Set(process.argv.slice(2));
const todo = catalog.filter(row=>!desired.size || desired.has(row.key));
if (desired.size && todo.length!==desired.size) throw Error('请提供 works/catalog.json 中的作品代号。');
const cli = process.env.DOUYIN_CLI || 'douyin-interact-bridge-cli';
const baseFont = bytes('assets/fonts/flower.ttf'), map=json('assets/fonts/meta.json');
function run(command,dir) {
  const step = spawnSync(cli,[command,dir,'--json'],{encoding:'utf8',maxBuffer:24*1024*1024});
  if (step.error?.code==='ENOENT') throw Error('未找到小站打包工具。请安装 douyin-interact-bridge-cli，或指定 DOUYIN_CLI。');
  if (step.error) throw step.error;
  let result;
  try { result=JSON.parse(step.stdout); }
  catch { throw Error(command+' 未返回 JSON。'+(step.stderr||step.stdout).slice(-500)); }
  if (step.status || !result.ok || result.errors?.length) {
    throw Error(command+' 未通过。'+JSON.stringify(result.errors||result.error||step.stderr).slice(0,1400));
  }
  return result;
}
for (const row of todo) {
  const meta = template(row), key=row.key, source=nativeSource(row,meta);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'cyberdad-'+key+'-'));
  try {
    for (const [file,data] of Object.entries(source)) save(path.join(dir,file),data);
    const media = mediaNames(row,meta);
    for (const file of media) save(path.join(dir,file),bytes(assetFile(file)));
    const ed = meta.base;
    save(path.join(dir,'assets/bgm.mp3'),bytes('assets/music/'+ed.bgm+'.mp3'));
    save(path.join(dir,'assets/edition.json'),pretty(ed));
    const letters = meta.chars+JSON.stringify(ed)+' 0123456789，。·、？！（）【】“”';
    save(path.join(dir,'fonts/NotoSansSC-Subset.ttf'),subset(baseFont,map,letters));
    save(path.join(dir,'fonts/OFL-NotoSansSC.txt'),bytes(license));
    const report = run('check',dir), pack = run('pack',dir);
    if (report.language_compatibility?.code_sha256!==pack.language_compatibility?.code_sha256) {
      throw Error('检查和打包的代码版本不同。');
    }
    const files = {};
    const content = unzipSync(fs.readFileSync(pack.zip));
    if (!content['assets/edition.json'] || JSON.parse(Buffer.from(content['assets/edition.json']).toString()).key!==key) {
      throw Error('打包结果与作品不符。');
    }
    for (const [file,buf] of Object.entries(content)) {
      if (file.endsWith('/') || file.startsWith('assets/') || file.startsWith('fonts/')) continue;
      files[safePath(file)] = buf;
    }
    for (const file of ['game.js','game.json','detail/game.js','project.config.json']) {
      if (!files[file]) throw Error('小站包缺少 '+file);
    }
    const old = dict[key]?.order || [];
    for (const [file,buf] of Object.entries(files)) save('native-cache/'+key+'/'+file,buf);
    dict[key]={source:fingerprint(source),files:fingerprint(files),order:Object.keys(files)};
    save('native-cache/manifest.json',pretty(dict)+'\n');
    for (const file of old) if (!Object.hasOwn(files,file)) {
      fs.rmSync(resolve('native-cache',key,safePath(file)),{force:true});
    }
    console.log(key+'  '+meta.title+'  已检查并重新打包，提醒 '+(report.warnings?.length||0)+' 项。');
    for (const warning of report.warnings || []) {
      console.warn('  '+[warning.rule,warning.file,warning.line,warning.message].filter(Boolean).join('  '));
    }
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
}
console.log('请运行 npm run build 更新网页。');
