"use strict";
// connect.ts - cliente frontend/visualizador para Pong (TypeScript)
//
// Nota: este archivo corrige el error TS18047 comprobando que `lastState`
// no sea null antes de acceder a sus propiedades `width`/`height`.
const statusEl = document.getElementById('status');
const debugEl = document.getElementById('debug');
const connectBtn = document.getElementById('connectBtn');
const disconnectBtn = document.getElementById('disconnectBtn');
const wsUrlInput = document.getElementById('wsUrl');
const canvas = document.getElementById('screen');
const ctx = canvas?.getContext('2d');
let ws = null;
let connected = false;
let lastState = null;
// Mantener último estado de inputs para evitar floods redundantes
const inputState = {
    1: { up: false, down: false },
    2: { up: false, down: false }
};
function logDebug(...args) {
  if (!debugEl) return;

  function fmtArg(a) {
    if (a instanceof Error) return a.stack || a.message;
    if (typeof a === 'object') {
      try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
    }
    return String(a);
  }
  function unescapeSpecialChars(s) {
    return s.replace(/\\r/g, '\r').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
  }

  const line = `[${new Date().toLocaleTimeString()}] ` + unescapeSpecialChars(args.map(fmtArg).join(' '));

  if (!debugEl.style.whiteSpace) debugEl.style.whiteSpace = 'pre-wrap';
  debugEl.textContent = line + '\n' + debugEl.textContent;
}
function setStatus(s) {
    if (!statusEl)
        return;
    statusEl.textContent = `Conexión: ${s}`;
}
function connect(url) {
    if (ws) {
        try {
            ws.close();
        }
        catch (e) { /* ignore */ }
    }
    try {
        ws = new WebSocket(url);
    }
    catch (err) {
        logDebug('Error creando WebSocket:', err);
        setStatus('error');
        return;
    }
    setStatus('conectando...');
    logDebug('Intentando conectar a', url);
    ws.addEventListener('open', () => {
        connected = true;
        setStatus('conectado');
        if (connectBtn)
            connectBtn.disabled = true;
        if (disconnectBtn)
            disconnectBtn.disabled = false;
        logDebug('Conectado al servidor');
        ws?.send(JSON.stringify({ type: 'hello', payload: 'frontend shared-key client' }));
    });
    ws.addEventListener('message', (ev) => {
        const text = typeof ev.data === 'string' ? ev.data : '[binary]';
        //logDebug('mensaje recibido', text);
        try {
            const msg = JSON.parse(text);
            handleServerMessage(msg);
        }
        catch (err) {
            logDebug('No JSON o parse fallo, mensaje crudo:', text);
        }
    });
    ws.addEventListener('close', (ev) => {
        connected = false;
        setStatus('desconectado');
        if (connectBtn)
            connectBtn.disabled = false;
        if (disconnectBtn)
            disconnectBtn.disabled = true;
        logDebug('Conexión cerrada', ev.code, ev.reason);
    });
    ws.addEventListener('error', (err) => {
        logDebug('Error WS', err);
    });
}
function disconnect() {
    if (ws) {
        ws.close();
        ws = null;
    }
    connected = false;
    setStatus('desconectado');
    if (connectBtn)
        connectBtn.disabled = false;
    if (disconnectBtn)
        disconnectBtn.disabled = true;
}
function handleServerMessage(msg) {
    if (!msg || !msg.type)
        return;
    if (msg.type === 'state') {
        lastState = msg.payload;
        // CORRECCIÓN: comprobar explicitamente que lastState no es null antes de acceder
        if (lastState && lastState.width && lastState.height && canvas) {
            // Aquí TypeScript ya sabe que lastState no es null
            canvas.width = lastState.width;
            canvas.height = lastState.height;
        }
    }
    else {
        logDebug('tipo mensaje desconocido:', msg.type);
    }
}
function draw() {
    requestAnimationFrame(draw);
    if (!ctx || !canvas)
        return;
    if (!lastState) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#999';
        ctx.font = '18px monospace';
        ctx.fillText('Esperando estado del servidor...', 20, 40);
        return;
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // línea central
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    // bola
    const ball = lastState.ball ?? { x: canvas.width / 2, y: canvas.height / 2, r: 6 };
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r ?? 6, 0, Math.PI * 2);
    ctx.fill();
    // paletas
    const paddles = lastState.paddles ?? [];
    ctx.fillStyle = '#fff';
    paddles.forEach((p) => {
        const px = p.x !== undefined ? p.x : (p.left ? 10 : canvas.width - 20);
        const py = p.y !== undefined ? p.y : 50;
        const pw = p.w !== undefined ? p.w : 10;
        const ph = p.h !== undefined ? p.h : 80;
        ctx.fillRect(px, py, pw, ph);
    });
    // marcadores
    const scores = lastState.scores ?? [0, 0];
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(scores[0] != null ? String(scores[0]) : '-', canvas.width / 4, 80);
    ctx.fillText(scores[1] != null ? String(scores[1]) : '-', (canvas.width * 3) / 4, 80);
}
// Mapeo de teclas para ambos jugadores
const keyMap = {
    w: { player: 1, action: 'up' },
    s: { player: 1, action: 'down' },
    ArrowUp: { player: 2, action: 'up' },
    ArrowDown: { player: 2, action: 'down' }
};
function sendInput(player, action, pressed) {
    if (!ws || ws.readyState !== WebSocket.OPEN)
        return;
    const msg = { type: 'input', payload: { player, action, pressed, ts: Date.now() } };
    // Evitar enviar redundantes
    if (inputState[player] && inputState[player][action] === pressed)
        return;
    inputState[player][action] = pressed;
    ws.send(JSON.stringify(msg));
    logDebug('enviado input', msg);
}
// Escuchar teclas para ambos jugadores (mismo cliente)
window.addEventListener('keydown', (ev) => {
    const map = keyMap[ev.key];
    if (!map)
        return;
    ev.preventDefault();
    sendInput(map.player, map.action, true);
}, { passive: false });
window.addEventListener('keyup', (ev) => {
    const map = keyMap[ev.key];
    if (!map)
        return;
    ev.preventDefault();
    sendInput(map.player, map.action, false);
}, { passive: false });
// Botones (si existen en el DOM)
connectBtn?.addEventListener('click', () => {
    const url = wsUrlInput?.value.trim() ?? '';
    if (!url)
        return alert('Introduce la URL del websocket');
    connect(url);
});
disconnectBtn?.addEventListener('click', () => {
    disconnect();
});
// Iniciar bucle de dibujo
draw();
// Exponer utilidades de depuración
// @ts-ignore
window.__pongFrontend = {
    connect: () => connect(wsUrlInput?.value ?? 'wss://probable-lamp-g4xq9r5r76r4c9gj6-3000.app.github.dev/:3000'),
    disconnect,
    lastState: () => lastState
};
logDebug('Cliente TypeScript listo. Pulsa Conectar y usa W/S y ↑/↓.');
//# sourceMappingURL=client.js.map