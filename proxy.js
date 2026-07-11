// Minimal reverse proxy that mounts the Metro dev server under /embed —
// the same shape as any app embedding the Expo web dev server behind a
// base path (nginx location block, Next.js rewrite, in-process mount, …).
//
//   npx expo start --port 8081   (terminal 1)
//   node proxy.js                (terminal 2)
//   open http://localhost:8082/embed
//
// The exported production site (npx expo export -p web) served under /embed
// works: its <a> hrefs are "/embed/about". In development the same <a> href
// is "/about", so clicking it escapes the mount point and 404s.
const http = require('http');

const METRO = { host: 'localhost', port: 8081 };
const BASE = '/embed';

http
  .createServer((req, res) => {
    if (req.url === BASE || req.url.startsWith(BASE + '/')) {
      // Strip the base path; Metro serves everything at /.
      const url = req.url.slice(BASE.length) || '/';
      const proxied = http.request(
        { ...METRO, path: url, method: req.method, headers: { ...req.headers, host: `${METRO.host}:${METRO.port}` } },
        (upstream) => {
          res.writeHead(upstream.statusCode, upstream.headers);
          upstream.pipe(res);
        }
      );
      req.pipe(proxied);
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end(`404 — nothing is served outside ${BASE}/ (this is the bug: dev links point here)\n`);
  })
  .listen(8082, () => console.log(`proxy: http://localhost:8082${BASE} -> http://${METRO.host}:${METRO.port}/`));
