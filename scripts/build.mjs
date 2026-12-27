import fs from 'node:fs';
import path from 'node:path';
import {bytes,text,json,resolve,save,sha,mime,inline,brand,bundle,catalog,samples,license,filename,assetFile,pretty} from './shared.mjs';
import {template,inspector,register,nativeSource,mediaNames,cachedPack} from './works.mjs';

const library = {mime:{}, items:[], usage:text('LICENSE'), fontMap:json('assets/fonts/meta.json'), music:{}};
const output = 'dist/web';
const webOnly = process.argv.includes('--web');
const asset = (value, type='application/octet-stream') => {
  const id = 'r'+sha(value).slice(0,20);
  if (!(id in library.mime)) {
    library.mime[id] = type;
    const file = output+'/res/'+id;
    if (!fs.existsSync(resolve(file)) || sha(bytes(file))!==sha(value)) save(file,value);
  }
  return id;
};
const include = file => asset(bytes(file),mime(file));
const escapeJSON = data => JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e');
function booth() {
  const embed = (name,data) => '<script id="'+name+'" type="text/plain">'+data+'</script>';
  const parts = ['garden','fruit','lily','dusk'].map(k => embed('garden-'+k,inline('assets/images/'+k+'.jpg')));
  for (const [id,file] of [['bgm','music/garden'],['voice','sounds/kitten'],['shutter','sounds/camera']]) {
    parts.push(embed(id,inline('assets/'+file+'.mp3')));
  }
  const actors = json('src/booth/cast.json');
  for (const actor of actors) {
    const file = actor.file;
    parts.push(embed('glb-'+actor.id,bytes('assets/models/glb/'+file).toString('base64')));
    parts.push(embed('ao-'+actor.id,bytes('assets/models/ao/'+actor.id+'.bin').toString('base64')));
    actor.picture = inline('assets/models/preview/'+file.replace('.glb','.png'));
  }
  parts.push(embed('files',escapeJSON(actors)));
  const fields = {ROBOT:inline('branding/robot.png'), STYLES:text('src/booth/look.css'),
    LICENSE:text('third-party/Three-MIT.txt'), PROGRAM:bundle(text('src/booth/viewer.js'),'src/booth'),
    DATA:parts.join('\n')};
  return text('src/booth/template.html').replace(/@@([A-Z]+)@@/g,(_,key)=>{
    if (!(key in fields)) throw Error('手办馆缺少 '+key);
    return fields[key];
  });
}
function shared() {
  library.font = include('assets/fonts/flower.ttf');
  library.license = asset(bytes(license),'text/plain');
  library.models = asset(booth(),mime('booth.html'));
  library.robot = include('branding/robot.png');
  library.cat = include('branding/cat.png');
  library.hero = include('branding/featured.jpg');
  library.example = json('examples/legacy/duo.json');
  library.samples = Object.fromEntries(samples.map(k=>[k,{
    draft:json('examples/'+k+'.json'), thumb:include('examples/'+k+'.jpg')
  }]));
  for (const [key,name] of Object.entries(json('assets/music/tracks.json'))) {
    library.music[key] = {name, id:include('assets/music/'+key+'.mp3')};
  }
  library.singleRuntime = asset(bundle(text('src/runtime/app.js'),'src/runtime'));
  library.singleHead = asset(text('src/runtime/standalone.html')
    .replace('@@CSS@@',()=>text('src/runtime/page.css')+text('src/runtime/player.css'))
    .replace('@@SHELL@@',()=>text('src/runtime/shell.html')));
}
function contents() {
  const manifest = json('native-cache/manifest.json');
  const preview = [];
  for (const row of catalog) {
    const meta = template(row), key = meta.key;
    const source = nativeSource(row,meta);
    const packed = cachedPack(key,source,manifest);
    const files = {src:{},pack:{},media:{}};
    // Keep the resource table deterministic and store shared assets only once.
    const assets = mediaNames(row,meta);
    for (const file of [...Object.keys(source),...assets].sort()) {
      if (Object.hasOwn(source,file)) files.src[file] = asset(source[file],mime(file));
      else files.media[file] = include(assetFile(file));
    }
    for (const [file,buf] of Object.entries(packed)) files.pack[file]=asset(buf,mime(file));
    meta.files = files;
    meta.effects = Object.fromEntries(row.effects.map(name=>[name,files.media['assets/'+name+'.mp3']]));
    meta.thumb = include('works/'+key+'/cover.jpg');
    meta.hotnames = row.labels;
    meta.refs = Object.fromEntries(Object.entries(meta.images).map(([name,file])=>[name,files.media[file]]));
    meta.play = asset(register(key,source['work.js']));
    if (!library.music[meta.base.bgm]) throw Error('缺少配乐 '+key);
    library.items.push(meta);
    preview.push(inspector(key));
  }
  return preview.join('\n');
}
function frame() {
  const icons = text('src/runtime/shell.html').split('<template id="shell">')[1].split('</defs></svg>')[0]
    + text('src/studio/icons.html') + '</defs></svg>';
  const css = text('src/runtime/page.css')+text('src/studio/site.css')+text('src/studio/identity.css')+text('src/studio/prompts.css');
  return brand(text('src/studio/site.html')
    .replace('@@SYMBOLS@@',()=>icons).replace('@@SHELF@@',()=>text('src/studio/shelf.html'))
    .replace(/@([a-z]+)@/g,(_,icon)=>'<svg class="ico" aria-hidden="true"><use href="#i-'+icon+'"/></svg>')
    .replace('@@CSS@@',()=>css).replace('@@FAVICON@@',()=>inline('branding/favicon.png')));
}
function writePage(file, offline, source, scripts) {
  const marker = offline ? '' : '<meta name="external-library" content="local">';
  const [start,end] = source.replace('@@EXTERNAL@@',marker).split('@@LIB@@');
  if (!end || start.includes('@@')) throw Error('工作台 HTML 模板有未填充的占位符');
  const out = resolve(file), tmp = out+'.tmp';
  fs.mkdirSync(path.dirname(out), {recursive:true});
  const fd = fs.openSync(tmp,'w');
  try {
    fs.writeFileSync(fd,start);
    if (offline) {
      for (const id of Object.keys(library.mime)) {
        fs.writeFileSync(fd,'<script type="text/plain" id="'+id+'">');
        fs.writeFileSync(fd,bytes(output+'/res/'+id).toString('base64'));
        fs.writeFileSync(fd,'</script>\n');
      }
    }
    fs.writeFileSync(fd,scripts+end);
  } finally { fs.closeSync(fd); }
  fs.renameSync(tmp,out);
  console.log(file+'  '+(fs.statSync(out).size/1e6).toFixed(2)+' MB');
}
function main() {
  shared();
  const previews = contents();
  const scripts = '<script id="library-data" type="application/json">'+escapeJSON(library)+'</script>\n'
    + '<script>const registry={};\n'+previews+'\n</script>\n'
    + '<script>'+bundle("import './src/studio/editor.js';")+'</script>\n';
  const source = frame();
  save(output+'/index.json',pretty(library));
  writePage(output+'/index.html',false,source,scripts);
  if (!webOnly) writePage('dist/'+filename,true,source,scripts);
  // Only remove obsolete, content-addressed files produced by this builder.
  for (const f of fs.readdirSync(resolve(output,'res'))) {
    if (/^r[0-9a-f]{20}$/.test(f) && !(f in library.mime)) fs.unlinkSync(resolve(output,'res',f));
  }
  console.log(library.items.length+' 款作品，'+Object.keys(library.mime).length+' 份资源。');
}
main();
