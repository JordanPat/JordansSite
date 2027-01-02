// Models built on the match records. Definitions are in docs/game-analytics.md.
import { HEIGHT, MAX_PUCK_SPEED, WIN_SCORE } from './physics';
import type { Match } from './stats';

const MIN_SHOTS = 5;
const cap = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 100);

export interface Aggression {
  score: number;
  shots: number;
  parts: { label: string; score: number; raw: string }[];
}

/** 0–100 index of attacking play: the plain average of four equally weighted signals. */
export function aggression(matches: Match[]): Aggression | null {
  const played = matches.filter((m) => m.shots?.length);
  const shots = played.flatMap((m) => m.shots ?? []);
  if (shots.length < MIN_SHOTS) return null;

  const zones = played.reduce(
    (sum, m) => {
      // The first row of zones is the one nearest the centre line.
      sum.front += m.zones[0] + m.zones[1] + m.zones[2];
      sum.all += m.zones.reduce((a, b) => a + b, 0);
      return sum;
    },
    { front: 0, all: 0 },
  );
  const seconds = played.reduce((total, m) => total + m.durationS, 0);
  const front = zones.all ? zones.front / zones.all : 0;
  const rate = shots.length / (Math.max(seconds, 1) / 60);
  const speed = shots.reduce((total, s) => total + Math.hypot(s.vx, s.vy), 0) / shots.length;
  const lunges = shots.filter((s) => s.lunge).length / shots.length;

  const parts = [
    { label: 'Playing forward', score: cap(front / 0.5), raw: `${Math.round(front * 100)}% of time up front` },
    { label: 'Attack rate', score: cap(rate / 30), raw: `${Math.round(rate)} hits a minute` },
    { label: 'Shot power', score: cap(speed / MAX_PUCK_SPEED), raw: `${Math.round((speed / HEIGHT) * 10) / 10} table lengths a second` },
    { label: 'Lunging', score: cap(lunges), raw: `${Math.round(lunges * 100)}% of hits moving forward` },
  ];
  return { score: Math.round(parts.reduce((t, p) => t + p.score, 0) / parts.length), shots: shots.length, parts };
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
