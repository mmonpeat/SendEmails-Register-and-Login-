// Browser client: single-window controls both players.
// Optimized logging: max 10 lines, readable format (Player X: Action -> Server: OK).

(function () {
  const statusEl = document.getElementById('status');
  const debugEl = document.getElementById('debug');
  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');

  let ws = null;
  let lastState = null;
  let reconnectDelay = 500;
  let pingTimer = null;

  // Track local pressed state
  const localPressed = { 'w': false, 's': false, 'ArrowUp': false, 'ArrowDown': false };

  // --- SISTEMA DE LOGS OPTIMIZADO ---
  const MAX_LOG_LINES = 10; // Solo guardamos las últimas 10 líneas

  function logEvent(message) {
    if (!debugEl) return;

    const row = document.createElement('div');
    // Formato simple de hora + mensaje
    row.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    row.style.borderBottom = "1px solid #222"; 
    row.style.padding = "2px 0";

    // Insertar al principio (arriba)
    debugEl.insertBefore(row, debugEl.firstChild);

    // Eliminar el último si pasamos de 10
    while (debugEl.children.length > MAX_LOG_LINES) {
      debugEl.removeChild(debugEl.lastChild);
    }
  }
  // ----------------------------------

  function setStatus(s) { if (statusEl) statusEl.textContent = 'Conexión: ' + s; }

  function buildWsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return proto + '//' + location.host + '/frontend';
  }

  function connect() {
    if (ws) try { ws.close(); } catch (e) {}
    const url = buildWsUrl();
    setStatus('conectando…');
    logEvent('Connecting to server...');
    ws = new WebSocket(url);

    ws.addEventListener('open', () => {
      setStatus('conectado');
      logEvent('Connected');
      try { ws.send(JSON.stringify({ type: 'hello', payload: {} })); } catch (e) {}
      
      if (pingTimer) clearInterval(pingTimer);
      pingTimer = setInterval(() => { try { ws.send(JSON.stringify({ type: 'ping' })); } catch (e) {} }, 15000);
    });

    ws.addEventListener('message', async (ev) => {
      let text = null;
      try {
        if (typeof ev.data === 'string') text = ev.data;
        else if (ev.data instanceof Blob) text = await ev.data.text();
        else if (ev.data instanceof ArrayBuffer) text = new TextDecoder().decode(ev.data);
      } catch (e) { /* ignore */ }
      
      if (!text) return;

      try {
        const msg = JSON.parse(text);
        
        if (msg.type === 'welcome') {
          logEvent(`Server welcome (slot: ${msg.payload.slot})`);
        } 
        else if (msg.type === 'input_received') {
          // Aquí está el cambio clave: Respuesta corta
          logEvent(`Server: OK`); 
        } 
        else if (msg.type === 'error') {
           logEvent(`Server: Error (${msg.payload})`);
        }
        else if (msg.type === 'state') {
          lastState = msg.payload;
          // NO logueamos state
        }
      } catch (e) {
        // ignore non-json
      }
    });

    ws.addEventListener('close', (ev) => {
      setStatus('desconectado');
      logEvent(`Disconnected (code: ${ev.code})`);
      if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
      setTimeout(() => {
        reconnectDelay = Math.min(5000, reconnectDelay * 1.5);
        logEvent(`Reconnecting...`);
        connect();
      }, reconnectDelay);
    });

    ws.addEventListener('error', (err) => {
      logEvent('WebSocket error');
    });
  }

  function sendInput(player, action, pressed) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    const msg = { type: 'input', payload: { player, action, pressed, ts: Date.now() } };
    try {
      ws.send(JSON.stringify(msg));
      
      // Aquí está el cambio clave: Log legible de envío
      const stateStr = pressed ? 'Down' : 'Up';
      logEvent(`Player ${player}: ${action} (${stateStr})`);
      
    } catch (e) {
      logEvent(`Error sending input`);
    }
  }

  function mapKeyToInput(key) {
    if (key === 'w') return { player: 1, action: 'up' };
    if (key === 's') return { player: 1, action: 'down' };
    if (key === 'ArrowUp') return { player: 2, action: 'up' };
    if (key === 'ArrowDown') return { player: 2, action: 'down' };
    return null;
  }

  window.addEventListener('keydown', (ev) => {
    if (!mapKeyToInput(ev.key)) return;
    if (localPressed[ev.key]) {
      ev.preventDefault();
      return; 
    }
    localPressed[ev.key] = true;
    ev.preventDefault();
    const mapping = mapKeyToInput(ev.key);
    if (mapping) sendInput(mapping.player, mapping.action, true);
  }, { passive: false });

  window.addEventListener('keyup', (ev) => {
    if (!mapKeyToInput(ev.key)) return;
    localPressed[ev.key] = false;
    ev.preventDefault();
    const mapping = mapKeyToInput(ev.key);
    if (mapping) sendInput(mapping.player, mapping.action, false);
  }, { passive: false });

  window.addEventListener('blur', () => {
    for (const key of Object.keys(localPressed)) {
      if (localPressed[key]) {
        const mapping = mapKeyToInput(key);
        if (mapping) sendInput(mapping.player, mapping.action, false);
        localPressed[key] = false;
      }
    }
  });

  function draw() {
    requestAnimationFrame(draw);
    if (!lastState) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#999';
      ctx.fillText('Esperando estado...', 20, 40);
      return;
    }

    if (lastState.width && lastState.height) {
      if (canvas.width !== lastState.width || canvas.height !== lastState.height) {
        canvas.width = lastState.width;
        canvas.height = lastState.height;
      }
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bola
    const ball = lastState.ball || { x: canvas.width / 2, y: canvas.height / 2, r: 6 };
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r || 6, 0, Math.PI * 2);
    ctx.fill();

    // Palas
    (lastState.paddles || []).forEach((p) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(p.x || 10, p.y || 50, p.w || 10, p.h || 80);
    });

    // Puntuación
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String((lastState.scores || [0, 0])[0]), canvas.width / 4, 80);
    ctx.fillText(String((lastState.scores || [0, 0])[1]), canvas.width * 3 / 4, 80);
  }

  connect();
  draw();

  window.__pongFrontend = { connect, sendInput };
})();