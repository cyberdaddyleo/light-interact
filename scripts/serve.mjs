// A local preview serves only the page and assets named in its manifest.
import fs from 'node:fs';
import http from 'node:http';
import {json,resolve,filename} from './shared.mjs';

const port = Number(process.env.PORT || 60331);
if (!Number.isInteger(port) || port<1 || port>65535) throw Error('PORT 应为 1–65535');
const dir = resolve('dist/web');
const descriptor = resolve(dir,'index.json');
if (!fs.existsSync(descriptor)) throw Error('请先运行 npm run build 或 npm run dev');
let version, table;
function assets() {
  const current = fs.statSync(descriptor).mtimeMs;
  if (current!==version) {
    table = json(descriptor).mime;
    version = current;
  }
  return table;
}
const server = http.createServer((req,res)=>{
  const end = code => { res.writeHead(code); res.end(); };
  if (!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)) return end(403);
  if (!['GET','HEAD'].includes(req.method)) return end(405);
  try {
    const route = new URL(req.url,'http://127.0.0.1').pathname;
    let file, type='text/html; charset=utf-8';
    if (route==='/' || route==='/index.html') file=resolve(dir,'index.html');
    else if (route==='/offline.html') file=resolve('dist',filename);
    else if (/^\/res\/r[0-9a-f]{20}$/.test(route) && (type=assets()[route.slice(5)])) file=resolve(dir,route.slice(1));
    else return end(404);
    if (!fs.existsSync(file)) return end(404);
    const size = fs.statSync(file).size;
    const headers = {
      'Content-Type':type, 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
      'Cross-Origin-Resource-Policy':'same-origin', 'Accept-Ranges':'bytes',
      'Cache-Control':route.startsWith('/res/') ? 'private, max-age=259200' : 'no-store'
    };
    let first=0,last=size-1;
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      first = Number(range[1]);
      last = Math.min(last, Number(range[2]||last));
      if (first>last) return end(416);
      headers['Content-Range']='bytes '+first+'-'+last+'/'+size;
    }
    headers['Content-Length']=last-first+1;
    res.writeHead(range ? 206 : 200,headers);
    if (req.method==='HEAD') return res.end();
    const stream = fs.createReadStream(file,{start:first,end:last});
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  } catch { end(500); }
});
server.on('error',e=>{
  console.error(e.code==='EADDRINUSE' ? '端口已占用，请通过 PORT 指定其他端口。' : e.message);
  process.exitCode=1;
});
server.listen(port,'127.0.0.1',()=>console.log('本机预览 http://127.0.0.1:'+port+'/   按 Ctrl+C 结束'));
