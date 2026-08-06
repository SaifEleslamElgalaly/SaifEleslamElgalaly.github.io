// Minimal static server with correct MIME types (python's http.server sends
// .mjs and .wasm as text/plain, which strict module loading rejects).
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = 'D:\portfolio';
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.wasm':'application/wasm', '.onnx':'application/octet-stream',
  '.json':'application/json', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png',
  '.woff2':'font/woff2', '.mp4':'video/mp4', '.ico':'image/x-icon', '.svg':'image/svg+xml',
  '.pdf':'application/pdf', '.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.pbix':'application/octet-stream' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  fs.readFile(f, (e, data) => {
    if (e) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(8080, () => console.log('serving D:\portfolio on 8080'));
