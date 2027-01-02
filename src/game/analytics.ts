// Models built on the match records. Definitions are in docs/game-analytics.md.
import { CpuProfile, HEIGHT, MAX_PUCK_SPEED, PROFILES, WIDTH, WIN_SCORE } from './physics';
import type { Match } from './stats';

const MIN_SHOTS = 5;
const cap = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 100);

export interface Aggression {
  score: number;
  shots: number;
  parts: { label: string; score: number; raw: string }[];
}

/** The measurements behind both the aggression score and the adaptive opponent. */
export function playStyle(matches: Match[]) {
  const played = matches.filter((m) => m.shots?.length);
  const shots = played.flatMap((m) => m.shots ?? []);
  if (shots.length < MIN_SHOTS) return null;

  // Zones are three rows (the first nearest the centre line) of three columns.
  const zones: number[] = Array(9).fill(0);
  for (const m of played) m.zones.forEach((seconds, i) => (zones[i] += seconds));
  const all = zones.reduce((a, b) => a + b, 0) || 1;
  const seconds = played.reduce((total, m) => total + m.durationS, 0);

  return {
    shots: shots.length,
    front: (zones[0] + zones[1] + zones[2]) / all,
    /** -1 if always in the left column, 1 if always in the right. */
    side: (zones[2] + zones[5] + zones[8] - zones[0] - zones[3] - zones[6]) / all,
    rate: shots.length / (Math.max(seconds, 1) / 60),
    speed: shots.reduce((total, s) => total + Math.hypot(s.vx, s.vy), 0) / shots.length,
    lunges: shots.filter((s) => s.lunge).length / shots.length,
  };
}

const between = (low: number, high: number, share: number) =>
  Math.round(low + (high - low) * Math.min(1, Math.max(0, share)));

/** A computer opponent tuned to how you play. Medium until there are enough hits to go on. */
export function adaptiveProfile(matches: Match[]): CpuProfile {
  const style = playStyle(matches);
  if (!style) return PROFILES.medium;
  return {
    speed: between(170, 430, style.speed / MAX_PUCK_SPEED),
    // The table is mirrored: your right is drawn on the right for the computer too.
    home: { x: between(WIDTH / 2 - 80, WIDTH / 2 + 80, (style.side + 1) / 2), y: between(75, 190, style.front / 0.5) },
    engage: between(220, 520, style.rate / 30),
    aimError: 0,
    charge: between(0, 60, style.lunges),
    power: 1,
  };
}

/** 0–100 index of attacking play: the plain average of four equally weighted signals. */
export function aggression(matches: Match[]): Aggression | null {
  const style = playStyle(matches);
  if (!style) return null;
  const { front, rate, speed, lunges } = style;

  const parts = [
    { label: 'Playing forward', score: cap(front / 0.5), raw: `${Math.round(front * 100)}% of time up front` },
    { label: 'Attack rate', score: cap(rate / 30), raw: `${Math.round(rate)} hits a minute` },
    { label: 'Shot power', score: cap(speed / MAX_PUCK_SPEED), raw: `${Math.round((speed / HEIGHT) * 10) / 10} table lengths a second` },
    { label: 'Lunging', score: cap(lunges), raw: `${Math.round(lunges * 100)}% of hits moving forward` },
  ];
  return { score: Math.round(parts.reduce((t, p) => t + p.score, 0) / parts.length), shots: style.shots, parts };
}

/** Chance of winning a point, from the points so far. The prior counts as two points each. */
export const pointRate = (player: number, cpu: number) => (player + 2) / (player + cpu + 4);

/** Chance of reaching the winning score first, if every point is won with probability p. */
export function winProbability(player: number, cpu: number, p = pointRate(player, cpu)): number {
  const seen = new Map<string, number>();
  const from = (a: number, b: number): number => {
    if (a >= WIN_SCORE) return 1;
    if (b >= WIN_SCORE) return 0;
    const key = `${a},${b}`;
    const known = seen.get(key);
    if (known !== undefined) return known;
    const value = p * from(a + 1, b) + (1 - p) * from(a, b + 1);
    seen.set(key, value);
    return value;
  };
  return from(player, cpu);
}
