// Air hockey simulation, kept free of React and canvas so it can be tested.
export const WIDTH = 400;
export const HEIGHT = 600;
export const PUCK_R = 15;
export const PADDLE_R = 28;
export const GOAL_W = 150;
export const WIN_SCORE = 5;
export const MAX_PUCK_SPEED = 850;
const CPU_LINE = 75;
// Seconds the puck may stay in one half before it is served again.
const SHOT_CLOCK = 7;

export const LEVELS = ['gimme', 'easy', 'medium', 'hard', 'adaptive'] as const;
export type Difficulty = (typeof LEVELS)[number];

/** What makes one computer opponent play differently from another. */
export interface CpuProfile {
  /** Paddle speed, pixels a second. */
  speed: number;
  /** Where it waits. */
  home: { x: number; y: number };
  /** It goes after a puck in its half moving slower than this. */
  engage: number;
  /** How far off it lines up when defending. */
  aimError: number;
  /** How far through the puck it drives when striking. */
  charge: number;
  /** Share of the puck's speed kept after it strikes; below 1 softens its shots. */
  power: number;
}

const standard = { home: { x: WIDTH / 2, y: CPU_LINE }, engage: 320, aimError: 0, charge: 0, power: 1 };
export const PROFILES: Record<Exclude<Difficulty, 'adaptive'>, CpuProfile> = {
  // Soft shots, and defends to one side of where the puck is going. Tuned in levels.test.ts.
  gimme: { ...standard, speed: 110, aimError: 80, power: 0.45 },
  easy: { ...standard, speed: 170 },
  medium: { ...standard, speed: 280 },
  hard: { ...standard, speed: 430 },
};

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface State {
  puck: Body;
  player: Body;
  cpu: Body;
  score: { player: number; cpu: number };
  /** Seconds the puck has been in its current half. */
  held: number;
}

export type GameEvent =
  /** A player strike: where it was and how the puck left. `lunge` means the paddle was moving forward. */
  | { type: 'hit'; x: number; y: number; vx: number; vy: number; lunge: boolean }
  | { type: 'goal'; scorer: 'player' | 'cpu'; x: number }
  | { type: 'cpuHit' }
  | { type: 'reserve' };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const body = (x: number, y: number): Body => ({ x, y, vx: 0, vy: 0 });

// The puck starts at rest in the half of whoever was just scored on.
const serve = (toPlayer: boolean): Body => body(WIDTH / 2, HEIGHT / 2 + (toPlayer ? 90 : -90));

export const newGame = (): State => ({
  puck: serve(true),
  player: body(WIDTH / 2, HEIGHT - CPU_LINE),
  cpu: body(WIDTH / 2, CPU_LINE),
  score: { player: 0, cpu: 0 },
  held: 0,
});

export const winner = ({ score }: State) => {
  if (score.player >= WIN_SCORE) return 'player';
  return score.cpu >= WIN_SCORE ? 'cpu' : null;
};

/** Where the puck will cross height y, allowing for side-wall bounces. */
export function predictX(puck: Body, y: number): number | null {
  const time = (y - puck.y) / puck.vy;
  if (!Number.isFinite(time) || time < 0) return null;
  const span = WIDTH - 2 * PUCK_R;
  const travelled = puck.x - PUCK_R + puck.vx * time;
  const folded = ((travelled % (2 * span)) + 2 * span) % (2 * span);
  return PUCK_R + (folded > span ? 2 * span - folded : folded);
}

/** Move a paddle toward a target within its own half, recording its velocity. */
function movePaddle(paddle: Body, x: number, y: number, top: boolean, maxSpeed: number, dt: number) {
  const tx = clamp(x, PADDLE_R, WIDTH - PADDLE_R);
  const ty = top
    ? clamp(y, PADDLE_R, HEIGHT / 2 - PADDLE_R)
    : clamp(y, HEIGHT / 2 + PADDLE_R, HEIGHT - PADDLE_R);
  const distance = Math.hypot(tx - paddle.x, ty - paddle.y);
  const share = distance === 0 ? 0 : Math.min(1, (maxSpeed * dt) / distance);
  const dx = (tx - paddle.x) * share;
  const dy = (ty - paddle.y) * share;
  paddle.x += dx;
  paddle.y += dy;
  paddle.vx = dx / dt;
  paddle.vy = dy / dt;
}

function cpuTarget({ puck, cpu }: State, profile: CpuProfile): [number, number] {
  const inReach = puck.y < HEIGHT / 2 && Math.hypot(puck.vx, puck.vy) < profile.engage;
  if (inReach) {
    // No room to get behind a puck on the back wall, so go straight at it.
    if (puck.y < PUCK_R + PADDLE_R) return [puck.x, puck.y];
    // Get behind the puck first, so a strike doesn't send it into our own goal.
    if (cpu.y > puck.y - 8) {
      const side = puck.x < WIDTH / 2 ? 1 : -1;
      return [puck.x + side * (PADDLE_R + PUCK_R + 6), puck.y - PADDLE_R - PUCK_R];
    }
    return [puck.x, puck.y + PUCK_R + profile.charge];
  }
  const { home, aimError } = profile;
  const intercept = puck.vy < 0 ? predictX(puck, home.y) : null;
  return intercept === null ? [home.x, home.y] : [intercept + aimError, home.y];
}

function collide(puck: Body, paddle: Body) {
  const dx = puck.x - paddle.x;
  const dy = puck.y - paddle.y;
  const distance = Math.hypot(dx, dy);
  const reach = PUCK_R + PADDLE_R;
  if (distance >= reach) return false;
  const nx = distance === 0 ? 0 : dx / distance;
  const ny = distance === 0 ? 1 : dy / distance;
  puck.x = paddle.x + nx * reach;
  puck.y = paddle.y + ny * reach;
  const closing = (puck.vx - paddle.vx) * nx + (puck.vy - paddle.vy) * ny;
  if (closing < 0) {
    puck.vx -= 1.9 * closing * nx;
    puck.vy -= 1.9 * closing * ny;
  }
  return closing < 0;
}

function bounceOffWalls(puck: Body) {
  if (puck.x < PUCK_R || puck.x > WIDTH - PUCK_R) {
    puck.x = clamp(puck.x, PUCK_R, WIDTH - PUCK_R);
    puck.vx = -puck.vx * 0.95;
  }
  const inGoalMouth = Math.abs(puck.x - WIDTH / 2) < GOAL_W / 2;
  if (!inGoalMouth && (puck.y < PUCK_R || puck.y > HEIGHT - PUCK_R)) {
    puck.y = clamp(puck.y, PUCK_R, HEIGHT - PUCK_R);
    puck.vy = -puck.vy * 0.95;
  }
}

// A puck pressed against a wall can't move away, so the paddle backs off instead.
function separate(paddle: Body, puck: Body) {
  const dx = paddle.x - puck.x;
  const dy = paddle.y - puck.y;
  const distance = Math.hypot(dx, dy);
  const reach = PUCK_R + PADDLE_R;
  if (distance === 0 || distance >= reach) return;
  paddle.x = puck.x + (dx / distance) * reach;
  paddle.y = puck.y + (dy / distance) * reach;
}

/** Advance the game by dt seconds. Mutates state and reports what happened. */
export function step(
  state: State,
  target: { x: number; y: number },
  opponent: keyof typeof PROFILES | CpuProfile,
  dt: number,
) {
  const profile = typeof opponent === 'string' ? PROFILES[opponent] : opponent;
  const events: GameEvent[] = [];
  if (winner(state)) return events;
  const { puck, player, cpu, score } = state;

  movePaddle(player, target.x, target.y, false, 1400, dt);
  const [cx, cy] = cpuTarget(state, profile);
  movePaddle(cpu, cx, cy, true, profile.speed, dt);

  const drag = Math.pow(0.8, dt);
  puck.vx *= drag;
  puck.vy *= drag;
  const wasOnPlayerSide = puck.y > HEIGHT / 2;
  puck.x += puck.vx * dt;
  puck.y += puck.vy * dt;

  const struck = collide(puck, player);
  if (collide(puck, cpu)) {
    puck.vx *= profile.power;
    puck.vy *= profile.power;
    events.push({ type: 'cpuHit' });
  }
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed > MAX_PUCK_SPEED) {
    puck.vx *= MAX_PUCK_SPEED / speed;
    puck.vy *= MAX_PUCK_SPEED / speed;
  }
  if (struck) {
    const { x, y, vx, vy } = puck;
    events.push({ type: 'hit', x, y, vx, vy, lunge: player.vy < -100 });
  }
  bounceOffWalls(puck);
  separate(player, puck);
  separate(cpu, puck);

  if (puck.y < -PUCK_R) {
    score.player += 1;
    events.push({ type: 'goal', scorer: 'player', x: puck.x });
    state.puck = serve(false);
  } else if (puck.y > HEIGHT + PUCK_R) {
    score.cpu += 1;
    events.push({ type: 'goal', scorer: 'cpu', x: puck.x });
    state.puck = serve(true);
  }

  const onPlayerSide = state.puck.y > HEIGHT / 2;
  state.held = state.puck === puck && onPlayerSide === wasOnPlayerSide ? state.held + dt : 0;
  if (state.held > SHOT_CLOCK) {
    state.puck = serve(onPlayerSide);
    state.held = 0;
    events.push({ type: 'reserve' });
  }
  return events;
}
