// Genera solo los archivos publicos del VPS. GitHub Pages conserva sus rutas.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

process.chdir(path.join(__dirname, '..'));
const origin = 'https://giqhdev.dev/';
const legacy = 'https://giqhdev.github.io/portafolio/';
const revision = process.env.GITHUB_SHA || execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim();
if (!/^[a-f0-9]{40}$/.test(revision)) throw Error('SHA invalido');
const files = new Set(execFileSync('git', ['ls-files','-z'], {encoding:'utf8'}).split('\0'));
const out = 'build-portfolio';
fs.mkdirSync(out); // Un directorio existente podria contener archivos ajenos.
function write(file, data) {
  const to = path.join(out,file);
  fs.mkdirSync(path.dirname(to),{recursive:true});
  fs.writeFileSync(to,data);
}
for (const file of files) {
  if (!/^(?:index\.html|robots\.txt|sitemap\.xml|css\/style\.css|js\/script\.js|Resources\/images\/[\w.-]+\.(?:jpg|jpeg|webp|png|avif|gif)|Resources\/cv\/CV_Gustavo_Quintana\.pdf)$/.test(file)) continue;
  if (!fs.lstatSync(file).isFile() || !fs.statSync(file).size) throw Error(file);
  if (!['index.html','sitemap.xml','robots.txt'].includes(file)) {
    write(file,fs.readFileSync(file));
    continue;
  }
  let body = fs.readFileSync(file,'utf8').replaceAll(legacy,origin);
  if (file === 'index.html' && !body.includes('rel="canonical"')) {
    body = body.replace('</title>', '</title>\n  <link rel="canonical" href="'+origin+'">');
  }
  if (file === 'sitemap.xml') body = body.replace(/\s*<lastmod>[^<]+<\/lastmod>/g,'');
  if (!body.includes(origin) || body.includes(legacy)) throw Error('Revisar '+file);
  write(file,body);
}
const html = fs.readFileSync(path.join(out,'index.html'),'utf8');
if (!html.includes('rel="canonical" href="'+origin+'"')) throw Error('Canonical incorrecta');
for (const [,raw] of html.matchAll(/(?:src|href|content)="([^"]+)"/g)) {
  const relative = raw.replace(origin,'').replace(/^\//,'').split(/[?#]/)[0];
  if (/^(css|js|Resources)\//i.test(relative) &&
      (!files.has(relative) || !fs.existsSync(path.join(out,relative)))) throw Error('Falta '+relative);
}
write('version.txt', revision+'\n');
for (const file of ['robots.txt','sitemap.xml','Resources/cv/CV_Gustavo_Quintana.pdf','Resources/images/social-preview.jpg']) {
  fs.accessSync(path.join(out,file));
}
console.log('Sitio listo: '+revision);
