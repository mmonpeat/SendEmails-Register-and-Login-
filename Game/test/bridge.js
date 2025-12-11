// bridge.js - robusto: usa GAME_URL (por defecto ws://localhost:3000) y reconexión con backoff.
// Reenvía mensajes entre frontends (WS path /frontend) y el game service.

const path = require('path');
const http = require('http');
const express = require('express');
const WebSocket = require('ws');

const PORT = process.env.BRIDGE_PORT ? Number(process.env.BRIDGE_PORT) : 8080;
// Cambiar la URL del juego con la variable de entorno GAME_URL (por ejemplo: ws://game-serv:3000 en compose)
const GAME_URL = process.env.GAME_URL || 'ws://localhost:3000';
const PING_INTERVAL = 20000; // ms

const app = express();
app.use(express.static(path.join(__dirname, '.')));
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/frontend', perMessageDeflate: false });

let gameWs = null;
let reconnectDelay = 1000; // backoff ms
let reconnectTimer = null;

function log(...args) { console.log('[bridge]', ...args); }

function tryDecodeBufferToString(buf) {
  try {
    const s = buf.toString('utf8');
    const nonPrintable = /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(s);
    return nonPrintable ? null : s;
  } catch (e) { return null; }
}

function connectToGame() {
  if (gameWs && gameWs.readyState === WebSocket.CONNECTING) return;
  log('connecting to game service at', GAME_URL);
  // Desactivar compresión para evitar problemas con proxies/intermediarios
  gameWs = new WebSocket(GAME_URL, { perMessageDeflate: false });

  gameWs.on('open', () => {
    log('connected to game service');
    reconnectDelay = 1000; // reset backoff
  });

  gameWs.on('message', (data) => {
    let out = data;
    let forwardedAs = typeof data === 'string' ? 'string' : (Buffer.isBuffer(data) ? 'buffer' : typeof data);

    if (Buffer.isBuffer(data)) {
      const decoded = tryDecodeBufferToString(data);
      if (decoded !== null) {
        out = decoded;
        forwardedAs = 'decoded-string';
      } else {
        forwardedAs = 'binary-buffer';
      }
    }

    const preview = typeof out === 'string' ? (out.length > 200 ? out.slice(0,200) + '…' : out) : `<${forwardedAs} ${Buffer.byteLength(data)} bytes>`;
    //log('recv from game (' + forwardedAs + '), forwarding to', wss.clients.size, 'clients — preview:', preview);

    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        try { client.send(out); } catch (e) { log('send to frontend failed', e && e.message ? e.message : e); }
      }
    });
  });

  gameWs.on('close', (code, reason) => {
    log('game connection closed', code, reason && reason.toString());
    scheduleReconnect();
  });

  gameWs.on('error', (err) => {
    log('game connection error', err && err.message ? err.message : err);
    try { gameWs.close(); } catch(e) {}
  });

  gameWs.on('pong', () => {
    // keepalive received
  });
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  log('scheduling reconnect in', reconnectDelay, 'ms');
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    reconnectDelay = Math.min(30_000, reconnectDelay * 1.5);
    connectToGame();
  }, reconnectDelay);
}

wss.on('connection', (ws, req) => {
  log('frontend client connected from', req.socket.remoteAddress);

  ws.on('message', (msg, isBinary) => {
    const preview = typeof msg === 'string' ? (msg.length > 200 ? msg.slice(0,200) + '…' : msg) : `<${isBinary ? 'binary' : typeof msg} ${Buffer.byteLength(msg)} bytes>`;
    log('recv from frontend, forwarding to game — preview:', preview);

    if (gameWs && gameWs.readyState === WebSocket.OPEN) {
      try { gameWs.send(msg, { binary: isBinary }); } catch (e) { log('failed to send to game service', e && e.message ? e.message : e); }
    } else {
      try { ws.send(JSON.stringify({ type: 'error', payload: 'game service not connected' })); } catch (e) {}
    }
  });

  ws.on('close', (code, reason) => {
    log('frontend client disconnected', code, reason && reason.toString());
  });

  ws.on('error', (err) => {
    log('frontend ws error', err && err.message ? err.message : err);
  });
});

// Keepalive: ping a gameWs y a frontends
setInterval(() => {
  if (gameWs && gameWs.readyState === WebSocket.OPEN) {
    try { gameWs.ping(); } catch (e) {}
  }
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN) {
      try { c.ping(); } catch (e) {}
    }
  });
}, PING_INTERVAL);

server.listen(PORT, '0.0.0.0', () => {
  log(`HTTP + WS server listening on http://0.0.0.0:${PORT}  (WS path: /frontend)`);
  log(`Static files served from /public`);
  // start connection to game (first attempt)
  connectToGame();
});