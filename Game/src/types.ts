export type Action = 'up' | 'down';

export interface InputPayload {
  player: number;
  action: Action;
  pressed: boolean;
  ts: number;
}

export interface Ball {
  x: number;
  y: number;
  r: number;
}

export interface PaddleState {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameState {
  width: number;
  height: number;
  ball: Ball;
  paddles: [PaddleState, PaddleState];
  scores: [number, number];
}