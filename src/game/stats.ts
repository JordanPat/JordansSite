// Match records and the figures derived from them. See docs/game-analytics.md.
import { Difficulty, GameEvent, GOAL_W, HEIGHT, LEVELS, WIDTH, Body } from './physics';

export type Input = 'mouse' | 'touch' | 'keyboard';

export interface Shot {
  /** Puck position and velocity just after the hit, in table pixels and pixels a second. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  lunge: boolean;
  t: number;
  /** What happened next: scored, returned by the computer, own goal, hit again, or neither. */
  outcome: 'goal' | 'returned' | 'conceded' | 'rehit' | 'none';
}

// Contact lasting several steps is one shot.
const SAME_SHOT_S = 0.25;

export interface Match {
  v: 1 | 2;
  playerId: string;
  sessionId: string;
  matchNumber: number;
  startedAt: string;
  durationS: number;
  difficulty: Difficulty;
  input: Input;
  prediction: boolean;
  completed: boolean;
  playerScore: number;
  cpuScore: number;
  hits: number;
  reserves: number;
  goals: { scorer: 'player' | 'cpu'; x: number; t: number }[];
  zones: number[];
  /** Missing from version 1 records. */
  shots?: Shot[];
}

const MATCHES = 'hockey.matches';
const PLAYER = 'hockey.playerId';
const SESSION = 'hockey.sessionId';
const KEEP = 200;

// Storage can be blocked by browser settings; stats then last only for this page view.
const memory = new Map<string, string>();
type Store = () => Storage;
const local: Store = () => localStorage;
const session: Store = () => sessionStorage;

function read(store: Store, key: string): string | null {
  try {
    return store().getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(store: Store, key: string, value: string) {
  try {
    store().setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

// randomUUID is missing on plain http, such as testing from a phone on the local network.
// getRandomValues works there too.
const randomId = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, '0')).join('');

function idFrom(store: Store, key: string): string {
  const saved = read(store, key);
  if (saved) return saved;
  const id = randomId();
  write(store, key, id);
  return id;
}

export function loadMatches(): Match[] {
  try {
    const parsed = JSON.parse(read(local, MATCHES) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((m) => m?.v === 1 || m?.v === 2) : [];
  } catch {
    return [];
  }
}

export function resetData() {
  memory.clear();
  try {
    localStorage.removeItem(MATCHES);
    localStorage.removeItem(PLAYER);
    sessionStorage.removeItem(SESSION);
  } catch {
    /* nothing was stored */
  }
}

/** Collects one match from the running game. */
export class Recorder {
  private startedAt: string | null = null;
  private duration = 0;
  private shots: Shot[] = [];
  private open: Shot | null = null;
  private lastHit = -Infinity;
  private reserves = 0;
  private goals: Match['goals'] = [];
  private zones: number[] = Array(9).fill(0);
  private prediction = false;
  private saved = false;

  /** Call once per simulation step. The match begins at the player's first hit. */
  tick(events: GameEvent[], paddle: Body, showPrediction: boolean, dt: number) {
    if (this.saved) return;
    if (!this.startedAt) {
      if (!events.some((e) => e.type === 'hit')) return;
      this.startedAt = new Date().toISOString();
    }
    this.duration += dt;
    this.prediction ||= showPrediction;
    const column = Math.min(2, Math.max(0, Math.floor((paddle.x / WIDTH) * 3)));
    const row = Math.min(2, Math.max(0, Math.floor(((paddle.y - HEIGHT / 2) / (HEIGHT / 2)) * 3)));
    this.zones[row * 3 + column] += dt;
    for (const event of events) {
      if (event.type === 'hit') this.hit(event);
      if (event.type === 'cpuHit') this.close('returned');
      if (event.type === 'reserve') this.close('none');
      if (event.type === 'goal') this.close(event.scorer === 'player' ? 'goal' : 'conceded');
      if (event.type === 'reserve') this.reserves += 1;
      if (event.type === 'goal') {
        const across = (event.x - (WIDTH - GOAL_W) / 2) / GOAL_W;
        this.goals.push({
          scorer: event.scorer,
          x: Math.round(Math.min(1, Math.max(0, across)) * 100) / 100,
          t: Math.round(this.duration),
        });
      }
    }
  }

  private hit({ x, y, vx, vy, lunge }: Extract<GameEvent, { type: 'hit' }>) {
    const values = { x: Math.round(x), y: Math.round(y), vx: Math.round(vx), vy: Math.round(vy), lunge };
    if (this.open && this.duration - this.lastHit < SAME_SHOT_S) {
      Object.assign(this.open, values);
    } else {
      this.close('rehit');
      this.open = { ...values, t: Math.round(this.duration * 10) / 10, outcome: 'none' };
      this.shots.push(this.open);
    }
    this.lastHit = this.duration;
  }

  private close(outcome: Shot['outcome']) {
    if (this.open) this.open.outcome = outcome;
    this.open = null;
  }

  /** Store the match if one started and isn't stored yet, and return it. */
  save(end: {
    difficulty: Difficulty;
    input: Input;
    completed: boolean;
    score: { player: number; cpu: number };
  }): Match | null {
    if (this.saved || !this.startedAt) return null;
    this.saved = true;
    const matches = loadMatches();
    const match: Match = {
      v: 2,
      playerId: idFrom(local, PLAYER),
      sessionId: idFrom(session, SESSION),
      matchNumber: (matches[matches.length - 1]?.matchNumber ?? 0) + 1,
      startedAt: this.startedAt,
      durationS: Math.round(this.duration),
      difficulty: end.difficulty,
      input: end.input,
      prediction: this.prediction,
      completed: end.completed,
      playerScore: end.score.player,
      cpuScore: end.score.cpu,
      hits: this.shots.length,
      reserves: this.reserves,
      goals: this.goals,
      zones: this.zones.map((s) => Math.round(s * 10) / 10),
      shots: this.shots,
    };
    matches.push(match);
    write(local, MATCHES, JSON.stringify(matches.slice(-KEEP)));
    return match;
  }
}

/** 95% Wilson score interval, which stays sensible with very few matches. */
export function wilson(wins: number, n: number): [number, number] {
  if (n === 0) return [0, 1];
  const z = 1.96;
  const p = wins / n;
  const base = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / base;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / base;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
}

export function summarize(matches: Match[]) {
  const completed = matches.filter((m) => m.completed);
  const byDifficulty = LEVELS.map((difficulty) => {
    const played = completed.filter((m) => m.difficulty === difficulty);
    const wins = played.filter((m) => m.playerScore > m.cpuScore).length;
    return { difficulty, n: played.length, wins, interval: wilson(wins, played.length) };
  });
  const margins = completed.map((m) => ({ match: m.matchNumber, margin: m.playerScore - m.cpuScore }));
  const conceded = [0, 0, 0];
  const zones: number[] = Array(9).fill(0);
  for (const m of matches) {
    for (const goal of m.goals) {
      if (goal.scorer === 'cpu') conceded[Math.min(2, Math.floor(goal.x * 3))] += 1;
    }
    m.zones.forEach((seconds, i) => (zones[i] += seconds));
  }
  const total = zones.reduce((a, b) => a + b, 0);
  return {
    completed: completed.length,
    abandoned: matches.length - completed.length,
    byDifficulty,
    margins,
    conceded,
    zoneShare: zones.map((s) => (total ? s / total : 0)),
  };
}
