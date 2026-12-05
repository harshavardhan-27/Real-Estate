// ============================================================================
// VERDANT & HAVEN | Full-Stack Application Server
// Node.js HTTP Server + node:sqlite Database + REST API + Static Asset Serving
// ============================================================================

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './backend/db.js';
import { handleApiRequest } from './backend/routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;

// Initialize the SQLite Relational Database
initDatabase();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jsx': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost:3000'}`);

  // 1. Route to Backend REST API
  if (url.pathname.startsWith('/api/')) {
    let bodyData = '';
    req.on('data', chunk => {
      bodyData += chunk;
    });

    req.on('end', () => {
      let parsedBody = null;
      if (bodyData) {
        try {
          parsedBody = JSON.parse(bodyData);
        } catch (e) {
          parsedBody = {};
        }
      }
      handleApiRequest(req, res, url, parsedBody);
    });
    return;
  }

  // 2. Serve Static Frontend & Public Assets
  let requestedPath = decodeURIComponent(url.pathname);
  if (requestedPath === '/' || requestedPath === '/index.html') {
    requestedPath = '/preview.html';
  }

  let filePath = requestedPath.startsWith('/assets/')
    ? path.join(__dirname, 'public', requestedPath)
    : path.join(__dirname, requestedPath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      if (requestedPath.startsWith('/assets/')) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Asset Not Found');
        return;
      } else {
        filePath = path.join(__dirname, 'preview.html');
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheHeader = requestedPath.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': cacheHeader,
      'Access-Control-Allow-Origin': '*'
    });
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('500 Server Error');
    });
    stream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(` ARUNODAYA LUXURY REAL ESTATE | FULL-STACK PORTAL`);
  console.log(` Database: SQLite (realestate.db via node:sqlite)`);
  console.log(` Backend REST API: http://localhost:${PORT}/api/`);
  console.log(` Frontend Web App:  http://localhost:${PORT}`);
  console.log(`======================================================\n`);
});
