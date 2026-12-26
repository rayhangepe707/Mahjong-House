import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');
const MENU_PATH = path.join(__dirname, 'menu.json');
const PORT = 3001;

function readMenu() {
  if (!fs.existsSync(MENU_PATH)) return [];
  return JSON.parse(fs.readFileSync(MENU_PATH, 'utf-8'));
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { orders: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = req.url || '/';

  if (req.method === 'GET' && url === '/api/menu') {
    sendJson(res, 200, readMenu());
    return;
  }

  if (req.method === 'GET' && url === '/api/orders') {
    const db = readDb();
    sendJson(res, 200, db.orders);
    return;
  }

  if (req.method === 'POST' && url === '/api/orders') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const order = JSON.parse(body);
        const db = readDb();
        db.orders.unshift(order);
        writeDb(db);
        sendJson(res, 201, order);
      } catch {
        sendJson(res, 400, { error: 'Invalid JSON' });
      }
    });
    return;
  }

  if (req.method === 'PATCH' && url.startsWith('/api/orders/')) {
    const orderId = url.replace('/api/orders/', '');
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const { status } = JSON.parse(body);
        const db = readDb();
        const idx = db.orders.findIndex((o) => o.id === orderId);
        if (idx === -1) {
          sendJson(res, 404, { error: 'Order not found' });
          return;
        }
        db.orders[idx].status = status;
        writeDb(db);
        sendJson(res, 200, db.orders[idx]);
      } catch {
        sendJson(res, 400, { error: 'Invalid JSON' });
      }
    });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Warkop Mahjong House API running at http://localhost:${PORT}`);
});
