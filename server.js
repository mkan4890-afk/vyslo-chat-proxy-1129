// Full-screen reverse proxy: serves TARGET_URL from this server (same-origin, no iframe limits).
const http = require('http');
const https = require('https');
const net = require('net');
const tls = require('tls');

const TARGET = new URL(process.env.TARGET_URL || 'https://vyslo-chat10142245.edgeone.dev/');
const PORT = process.env.PORT || 10000;
const agent = new https.Agent({ keepAlive: true, maxSockets: 256 });
const HOP = /^(connection|keep-alive|proxy-authenticate|proxy-authorization|te|trailer|transfer-encoding|upgrade)$/i;

function clientIp(req) {
  /* cf-connecting-ip は Render の前にいる Cloudflare が上書きするので偽装できない */
  return String(req.headers['cf-connecting-ip'] || req.headers['true-client-ip'] ||
    (req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket.remoteAddress || '').trim().replace(/^::ffff:/, '');
}
function upHeaders(req) {
  const h = { ...req.headers, host: TARGET.host };
  delete h.referer; delete h.origin;
  for (const k of Object.keys(h)) if (/^(x-proxy-|eo-|x-render-|rndr-|cf-)/i.test(k) || HOP.test(k)) delete h[k];
  const ip = clientIp(req);
  h['x-forwarded-for'] = ip; h['x-proxy-client-ip'] = ip;
  /* Vyslo 側はこの合言葉が一致したときだけ x-proxy-client-ip を本当のIPとして記録する。
     Render の環境変数 PROXY_SECRET で上書きできる（変えるなら EdgeOne 側の PROXY_SECRET も同じ値に）。 */
  h['x-proxy-secret'] = process.env.PROXY_SECRET || '0c21ce19a96b41e9a0cae8d7ce4a8a8c4f04b12c60276554';
  return h;
}

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.end('ok'); return; }
  const up = https.request({ host: TARGET.hostname, port: 443, agent, path: req.url, method: req.method, headers: upHeaders(req) }, (r) => {
    const h = {};
    for (const [k, v] of Object.entries(r.headers)) if (!HOP.test(k)) h[k] = v;
    delete h['x-frame-options'];
    delete h['content-security-policy'];
    delete h['strict-transport-security'];
    if (h['set-cookie']) h['set-cookie'] = [].concat(h['set-cookie']).map(c => c.replace(/;\s*domain=[^;]*/i, ''));
    if (h.location) h.location = h.location.replace(TARGET.origin, '');
    res.writeHead(r.statusCode, h);
    r.pipe(res);
  });
  up.setTimeout(60000, () => up.destroy());
  up.on('error', () => { if (!res.headersSent) res.statusCode = 502; res.end('Bad gateway'); });
  req.pipe(up);
});

// WebSocket passthrough
server.on('upgrade', (req, socket, head) => {
  const s = tls.connect(443, TARGET.hostname, { servername: TARGET.hostname }, () => {
    const h = upHeaders(req); h.connection = 'Upgrade'; h.upgrade = req.headers.upgrade;
    let msg = `${req.method} ${req.url} HTTP/1.1\r\n`;
    for (const [k, v] of Object.entries(h)) msg += `${k}: ${v}\r\n`;
    s.write(msg + '\r\n'); if (head && head.length) s.write(head);
    s.pipe(socket); socket.pipe(s);
  });
  s.on('error', () => socket.destroy()); socket.on('error', () => s.destroy());
});

server.keepAliveTimeout = 65000;
server.listen(PORT, () => console.log('proxying', TARGET.origin, 'on', PORT));
