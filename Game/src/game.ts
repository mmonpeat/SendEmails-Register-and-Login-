import { GameState, Ball, PaddleState } from './types';
import { Player } from './player';

/**
 * Core game simulation class. Handles physics, collisions and scoring.
 */
export class Game {
  public width: number;
  public height: number;
  public ball: Ball;
  public paddles: [PaddleState, PaddleState];
  public scores: [number, number] = [0, 0];

  // physics
  private ballSpeed = 320; // pixels/sec
  private ballVX = 200; // initial velocity
  private ballVY = 140;

  // paddle movement speed
  private paddleSpeed = 300; // pixels/sec

  constructor(width = 800, height = 600) {
    this.width = width;
    this.height = height;

    this.ball = { x: width / 2, y: height / 2, r: 7 };

    this.paddles = [
      { x: 10, y: height / 2 - 40, w: 10, h: 80 },
      { x: width - 20, y: height / 2 - 40, w: 10, h: 80 }
    ];
  }

  resetBall(serveTo: 1 | 2 | null = null) {
    this.ball.x = this.width / 2;
    this.ball.y = this.height / 2;
    this.ball.r = 7;

    // choose direction: towards the player who lost or random
    const dir = serveTo ? (serveTo === 1 ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1);
    this.ballVX = dir * this.ballSpeed * (0.8 + Math.random() * 0.4);
    this.ballVY = (Math.random() * 2 - 1) * this.ballSpeed * 0.4;
  }

  /**
   * Advance the world by delta seconds. Apply player inputs to paddles and move the ball.
   */
  step(delta: number, players: [Player | null, Player | null]) {
    // Move paddles based on input
    players.forEach((p, idx) => {
      if (!p) return;
      const pad = this.paddles[idx];
      if (p.inputs.up) {
        pad.y -= this.paddleSpeed * delta;
      } else if (p.inputs.down) {
        pad.y += this.paddleSpeed * delta;
      }
      // Clamp inside bounds
      pad.y = Math.max(0, Math.min(this.height - pad.h, pad.y));
    });

    // Move ball
    this.ball.x += this.ballVX * delta;
    this.ball.y += this.ballVY * delta;

    // Collide with top/bottom
    if (this.ball.y - this.ball.r < 0) {
      this.ball.y = this.ball.r;
      this.ballVY = Math.abs(this.ballVY);
    } else if (this.ball.y + this.ball.r > this.height) {
      this.ball.y = this.height - this.ball.r;
      this.ballVY = -Math.abs(this.ballVY);
    }

    // Collide with paddles
    // Left paddle
    const left = this.paddles[0];
    const right = this.paddles[1];

    if (this.ball.x - this.ball.r <= left.x + left.w) {
      if (this.ball.y >= left.y && this.ball.y <= left.y + left.h) {
        // Hit left paddle
        this.ball.x = left.x + left.w + this.ball.r;
        this.ballVX = Math.abs(this.ballVX) * 1.05; // speed up a bit
        this.reflectFromPaddle(left, true);
      } else {
        // Miss -> point for right
        this.scores[1] += 1;
        this.resetBall(2);
      }
    } else if (this.ball.x + this.ball.r >= right.x) {
      if (this.ball.y >= right.y && this.ball.y <= right.y + right.h) {
        // Hit right paddle
        this.ball.x = right.x - this.ball.r;
        this.ballVX = -Math.abs(this.ballVX) * 1.05;
        this.reflectFromPaddle(right, false);
      } else {
        // Miss -> point for left
        this.scores[0] += 1;
        this.resetBall(1);
      }
    }
  }

  private reflectFromPaddle(paddle: PaddleState, isLeft: boolean) {
    // Compute hit position relative to paddle center [-1..1]
    const relativeY = (this.ball.y - (paddle.y + paddle.h / 2)) / (paddle.h / 2);
    const bounceAngle = relativeY * (Math.PI / 3); // up to 60 degrees
    const speed = Math.hypot(this.ballVX, this.ballVY) * 1.0;
    const dir = isLeft ? 1 : -1;
    this.ballVX = Math.cos(bounceAngle) * speed * dir;
    this.ballVY = Math.sin(bounceAngle) * speed;
  }

  getState(): GameState {
    return {
      width: this.width,
      height: this.height,
      ball: { ...this.ball },
      paddles: [{ ...this.paddles[0] }, { ...this.paddles[1] }],
      scores: [this.scores[0], this.scores[1]]
    };
  }
}