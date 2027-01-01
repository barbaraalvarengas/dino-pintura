// Junta tudo em docs/ (para o GitHub Pages) e preview.html (página de teste no Claude).
const fs = require('fs'), crypto = require('crypto'), r = f => fs.readFileSync(__dirname + '/' + f);
fs.mkdirSync(__dirname + '/docs', { recursive: true });
const html = r('index.src.html').toString().replace('__FONT__', () => r('baloo.woff2').toString('base64')).replace('__ART__', () => r('art.js') + '\n' + r('art-antiga.js') + '\n' + r('fotos.js')).replace('__APP__', () => ['app.js', 'palavras-dados.js', 'palavras-novas.js', 'palavras.js', 'memoria.js', 'contas.js', 'ingles.js', 'quebra.js', 'loja.js', 'bicho.js', 'maquina.js'].map(f => r(f)).join('\n') + '\nDino.start();');
const v = crypto.createHash('sha1').update(html).update(Buffer.concat(fs.readdirSync(__dirname + '/docs/img').sort().map(f => r('docs/img/' + f)))).digest('hex').slice(0, 8);
const imgs = fs.readdirSync(__dirname + '/docs/img').sort().map(f => `, 'img/${f}'`).join('');
fs.writeFileSync(__dirname + '/docs/index.html', html);
fs.writeFileSync(__dirname + '/docs/manifest.webmanifest', JSON.stringify({ name: 'Dino Pintura', short_name: 'Dino Pintura', lang: 'pt-BR', start_url: './', scope: './', display: 'standalone', background_color: '#ffc93c', theme_color: '#ffc93c', icons: [192, 512].map(s => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }));
fs.writeFileSync(__dirname + '/docs/sw.js', `const V = 'dino-${v}', F = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'${imgs}];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dino-') && n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))) });
`);
fs.writeFileSync(__dirname + '/docs/.nojekyll', '');
