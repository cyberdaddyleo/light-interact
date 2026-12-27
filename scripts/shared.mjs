// All paths resolve against this checkout. No external files, credentials or services.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildSync } from 'esbuild';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const resolve = (...paths) => path.resolve(root, ...paths);
export const bytes = file => fs.readFileSync(resolve(file));
export const text = file => bytes(file).toString('utf8');
export const json = file => JSON.parse(text(file));
export const sha = data => createHash('sha256').update(data).digest('hex');
export const pretty = value => JSON.stringify(value, null, 2);
export const catalog = json('works/catalog.json');
export const identity = json('src/studio/identity.json');
export const product = identity.brand + identity.mark + identity.product;
export const filename = product + '.html';
export const samples = ['link','trip','fraction','train','duo'];
export const license = 'third-party/OFL-NotoSansSC.txt';
if (!product || /[<>:"/\\|?*\x00-\x1F]/.test(product)) throw Error('工作台名称包含无效的文件名字符');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.email)) throw Error('请核对商用许可授权邮箱');
export function save(file, data) {
  const dest = resolve(file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = dest + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, dest);
}
export function safePath(file) {
  if (!file || file.includes('\\') || file.includes(':') || file.split('/').some(p => !p || p === '.' || p === '..')) {
    throw Error('无效的包内文件名 ' + file);
  }
  return file;
}
export function mime(file) {
  const types = { '.jpg':'image/jpeg', '.png':'image/png', '.mp3':'audio/mpeg',
    '.txt':'text/plain;charset=utf-8', '.ttf':'font/ttf', '.html':'text/html;charset=utf-8' };
  return types[path.extname(file)] || 'application/octet-stream';
}
export const inline = file => 'data:' + mime(file) + ';base64,' + bytes(file).toString('base64');
export function bundle(code, folder='.', {minify=true, globalName}={}) {
  const dir = resolve(folder);
  const result = buildSync({
    absWorkingDir:dir, stdin:{contents:code, resolveDir:dir, loader:'js'},
    bundle:true, write:false, platform:'browser', format:'iife', target:'es2020',
    legalComments:'none', charset:'utf8', minify, globalName, logLevel:'silent'
  });
  return result.outputFiles[0].text.trim().replaceAll('</script', '<\\/script');
}
export function escapeHtml(s) {
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#x27;');
}
export function brand(source, html=true) {
  const format = html ? escapeHtml : String;
  const {brand,mark,product:label,developer,email} = identity;
  const wordmark = '<span class="wordmark"><span class="brandname">' + format(brand)
    + '<sup>' + format(mark) + '</sup></span><span class="productname">' + format(label) + '</span></span>';
  const fields = { NAME:format(product), WORDMARK:wordmark, DEVELOPER:format(developer), EMAIL:format(email) };
  return source.replace(/@@(NAME|WORDMARK|DEVELOPER|EMAIL)@@/g, (_,key) => fields[key]);
}
export function fingerprint(files) {
  return sha(Object.keys(files).sort().map(file => file+'\0'+sha(files[file])+'\n').join(''));
}
export const assetFile = name => {
  if (!/^assets\/[a-zA-Z0-9_.-]+\.(jpg|png|mp3)$/.test(name)) throw Error('素材路径不正确 ' + name);
  return name.replace('assets/', name.endsWith('.mp3') ? 'assets/sounds/' : 'assets/images/');
};
