import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'crypto';
import { Game } from './game';
import { Player } from './player';
import { InputPayload } from './types';

const PORT = Number(process.env.PORT || 3000);
const RECONNECT_TIMEOUT = 30_000; // ms
const PING_INTERVAL = 20_000; // ms

/**
 * PongServer: gestión de conexiones, reconexiones y loop de juego.
 * - asigna slots 1/2
 * - permite controlar ambos slots desde la misma conexión (crea slot dinámicamente si hace falta)
 * - envía ack para inputs recibidos (input_received) para que el frontend muestre cómo ha sido recibido
 */
class PongServer {
  private app = express();
  private server = http.createServer(this.app);
  private wss = new WebSocketServer({ server: this.server, perMessageDeflate: false });
  private game = new Game(800, 600);
  private players: [Player | null, Player | null] = [null, null];
  private clientsById: Map<string, Player> = new Map();
  private lastTick = Date.now();
  private tickRate = 60; // Hz
  private stateBroadcastInterval: NodeJS.Timeout;

  constructor() {
    // sirve carpeta public si existe
    this.app.use(express.static('public'));

    this.wss.on('connection', (ws) => this.onWsConnection(ws));

    // game loop y ping/pong
    this.stateBroadcastInterval = setInterval(() => this.gameLoop(), 1000 / this.tickRate);
    setInterval(() => this.pingClients(), PING_INTERVAL);
  }

  start(port = PORT) {
    this.server.listen(port, '0.0.0.0', () => {
      console.log(`Pong server listening on ws://0.0.0.0:${port}`);
    });
  }

  private onWsConnection(ws: WebSocket) {
    // Handlers por socket: esperamos 'hello' e 'input'
    ws.on('message', (data) => {
      try {
        const text = typeof data === 'string' ? data : data.toString();
        const msg = JSON.parse(text);
        this.handleMessage(ws, msg);
      } catch (e) {
        // ignorar no-JSON
      }
    });

    ws.on('close', (code) => {
      // mark any player attached to this ws as disconnected
      for (const p of this.players) {
        if (p && p.ws === ws) {
          p.disconnect();
          console.log('Client disconnected', p.id, 'slot', p.slot, code);
        }
      }
    });

    ws.on('error', (err) => {
      console.warn('WebSocket error', err && (err as Error).message ? (err as Error).message : err);
    });

    // sugerencia para el cliente
    try { ws.send(JSON.stringify({ type: 'hello_ack', payload: 'send hello { clientId?: string } to join' })); } catch (e) {}
  }

  private handleMessage(ws: WebSocket, msg: any) {
    if (!msg || typeof msg.type !== 'string') return;
    switch (msg.type) {
      case 'hello':
        this.handleHello(ws, msg.payload);
        break;
      case 'input':
        this.handleInput(ws, msg.payload as InputPayload);
        break;
      case 'ping':
        // keepalive desde cliente, no acción adicional
        break;
      default:
        break;
    }
  }

  private handleHello(ws: WebSocket, payload: { clientId?: string; prefer?: 1 | 2 | 0 }) {
    const requestedId = payload && payload.clientId;
    let player: Player | null = null;

    // reattach por clientId si procede
    if (requestedId && this.clientsById.has(requestedId)) {
      const candidate = this.clientsById.get(requestedId)!;
      const elapsed = Date.now() - candidate.lastSeen;
      if (!candidate.connected && elapsed <= RECONNECT_TIMEOUT) {
        candidate.attachSocket(ws);
        player = candidate;
        console.log('Reattached client', candidate.id, 'to slot', candidate.slot);
      }
    }

    if (!player) {
      const prefer = payload && payload.prefer ? payload.prefer : 0;

      // si no hay ningun jugador asignado, asignamos slots disponibles
      if (this.players[0] === null && (prefer === 0 || prefer === 1)) {
        const id = randomUUID();
        player = new Player(id, 1, this.game.height / 2 - 40);
        player.attachSocket(ws);
        this.players[0] = player;
        this.clientsById.set(id, player);
        console.log('Assigned new player', id, 'slot 1');
      } else if (this.players[1] === null && (prefer === 0 || prefer === 2)) {
        const id = randomUUID();
        player = new Player(id, 2, this.game.height / 2 - 40);
        player.attachSocket(ws);
        this.players[1] = player;
        this.clientsById.set(id, player);
        console.log('Assigned new player', id, 'slot 2');
      } else {
        // si no hay slots, asignar observer (slot 0)
        const id = randomUUID();
        player = new Player(id, 0, 0);
        player.attachSocket(ws);
        this.clientsById.set(id, player);
        console.log('Assigned observer', id);
      }
    }

    // responder con welcome y estado inicial
    try {
      ws.send(JSON.stringify({
        type: 'welcome',
        payload: { clientId: player.id, slot: player.slot, state: this.game.getState() }
      }));
    } catch (e) {}
  }

  private handleInput(ws: WebSocket, payload: InputPayload) {
    if (!payload || typeof payload.player !== 'number') return;
    const slotIndex = payload.player === 1 ? 0 : 1;

    // Si el slot no existe aún, crearlo dinámicamente y adjuntarlo a este websocket
    if (!this.players[slotIndex]) {
      const id = randomUUID();
      const slotNum = payload.player === 1 ? 1 : 2;
      const p = new Player(id, slotNum as 1 | 2, this.game.height / 2 - 40);
      p.attachSocket(ws);
      this.players[slotIndex] = p;
      this.clientsById.set(id, p);
      console.log('Dynamically created slot', slotNum, 'for incoming input (id', id, ')');
    }

    const player = this.players[slotIndex];
    if (!player) return;

    // Aceptamos inputs desde cualquier websocket (shared local keyboard)
    if (payload.action === 'up' || payload.action === 'down') {
      player.setInput(payload.action, payload.pressed);
      // enviar ack al remitente para que pueda mostrar que el servidor recibió este input
      try {
        ws.send(JSON.stringify({ type: 'input_received', payload }));
      } catch (e) {}
    }
  }

  private pingClients() {
    // ping a todos los clientes para mantener la conexión
    this.wss.clients.forEach((c) => {
      if (c.readyState === WebSocket.OPEN) {
        try { c.ping(); } catch (e) {}
      }
    });

    // liberar slots expirados
    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      if (p && !p.connected) {
        const elapsed = Date.now() - p.lastSeen;
        if (elapsed > RECONNECT_TIMEOUT) {
          console.log('Releasing slot', p.slot, 'for client', p.id);
          this.clientsById.delete(p.id);
          this.players[i] = null;
        }
      }
    }
  }

  private broadcastState() {
    const state = this.game.getState();
    const payload = JSON.stringify({ type: 'state', payload: state });
    this.wss.clients.forEach((c) => {
      if (c.readyState === WebSocket.OPEN) {
        try { c.send(payload); } catch (e) {}
      }
    });
  }

  private gameLoop() {
    const now = Date.now();
    const delta = Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    const playersArr: [Player | null, Player | null] = [this.players[0], this.players[1]];
    this.game.step(delta, playersArr);
    this.broadcastState();
  }
}

const srv = new PongServer();
srv.start();