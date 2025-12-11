export type Action = 'up' | 'down';

/**
 * Representa un jugador (slot). Mantiene estado de la pala, score y la socket adjunta.
 */
export class Player {
  readonly id: string;
  public slot: 1 | 2 | 0;
  public y: number;
  public score: number = 0;
  public connected: boolean = false;
  public lastSeen = Date.now();
  public inputs: Record<Action, boolean>;
  public ws: any = null; // WebSocket type depends on runtime

  public paddleWidth = 10;
  public paddleHeight = 80;

  constructor(id: string, slot: 1 | 2 | 0, startY: number) {
    this.id = id;
    this.slot = slot;
    this.y = startY;
    // input state always starts false
    this.inputs = { up: false, down: false };
  }

  isMoving(): boolean {
    return this.inputs.up || this.inputs.down;
  }

  setInput(action: Action, pressed: boolean) {
    this.inputs[action] = pressed;
    this.lastSeen = Date.now();
  }

  resetInputs() {
    this.inputs.up = false;
    this.inputs.down = false;
  }

  disconnect() {
    this.connected = false;
    this.ws = null;
    this.lastSeen = Date.now();
    // keep inputs? reset to avoid drift on reconnection
    this.resetInputs();
  }

  attachSocket(ws: any) {
    this.ws = ws;
    this.connected = true;
    this.lastSeen = Date.now();
    // reset inputs on attach to avoid resuming stale pressed state
    this.resetInputs();
  }
}