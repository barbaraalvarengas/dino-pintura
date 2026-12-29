// serve docs/ em http://localhost:<porta>/app/ (um servidor só, nas portas que os testes usam)
const f = require('fs'), D = process.env.DINO + '/docs/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png', webp: 'image/webp' };
for (const p of [8130, 8132, 8133]) require('http').createServer((q, r) => { const u = q.url.split('?')[0].replace('/app/', '') || 'index.html'; try { const d = f.readFileSync(D + u); r.writeHead(200, { 'content-type': T[u.split('.').pop()] || 'application/json' }); r.end(d) } catch { r.writeHead(404); r.end() } }).listen(p);
