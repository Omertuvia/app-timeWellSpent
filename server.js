// Tiny zero-dependency web server for the firefly clock.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = process.env.PORT || 8080;
const VERSION = fs.readFileSync(path.join(__dirname, 'version.txt'), 'utf8').trim();
const PAGE = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));
const STARTED_AT = new Date().toISOString();

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  res.end(body);
}

const sendJson = (res, status, body) => send(res, status, 'application/json', JSON.stringify(body));

const server = http.createServer((req, res) => {
  switch (req.url.split('?')[0]) {
    case '/':
      return send(res, 200, 'text/html; charset=utf-8', PAGE);
    case '/health':
      return sendJson(res, 200, { status: 'ok' });
    case '/api/info':
      return sendJson(res, 200, {
        message: 'time well spent',
        version: VERSION,
        startedAt: STARTED_AT,
        hostname: os.hostname(),
      });
    default:
      return sendJson(res, 404, { error: 'not found' });
  }
});

server.listen(PORT, () => console.log(`timeWellSpent v${VERSION} listening on port ${PORT}`));

// Node runs as PID 1 in the container, so it has to handle the stop signal itself.
process.on('SIGTERM', () => process.exit(0));
