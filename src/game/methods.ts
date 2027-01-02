// The back of each metric card. Keep these in step with the code and docs/game-analytics.md.
export interface Method {
  technique: string;
  how: string;
  limits: string;
  source: string;
}

export const methods = {
  winChance: {
    technique: 'Markov chain with a Bayesian prior',
    how: 'The chance of winning a point is (won + 2) / (played + 4), the average of a Beta(2, 2) prior updated by the score. Dynamic programming then sums every path to 5.',
    limits: 'Treats points as independent and ignores difficulty and play style.',
    source: 'src/game/analytics.ts',
  },
  winRate: {
    technique: 'Wilson score interval',
    how: 'A 95% range around wins / finished matches. Unlike the simple normal approximation, it stays between 0 and 100% and behaves with very few matches.',
    limits: 'Assumes matches are independent. Practice and repeat players break that.',
    source: 'src/game/stats.ts',
  },
  aggression: {
    technique: 'Feature engineering into a composite index',
    how: 'Four signals from shot and position data, each scaled to 0–100 against a fixed maximum, then averaged with equal weights: time up front, hits per minute, shot speed and hits made moving forward.',
    limits: 'The maximums and weights are chosen by hand and not yet validated against results.',
    source: 'src/game/analytics.ts',
  },
  margins: {
    technique: 'Time series of match results',
    how: 'Your score minus the computer’s for each finished match, in order, as a first look at a learning curve.',
    limits: 'No trend is fitted yet, and a change of difficulty shifts the numbers.',
    source: 'src/game/stats.ts',
  },
  conceded: {
    technique: 'Spatial binning',
    how: 'The puck’s position as it crosses your goal is normalised from 0 to 1 and counted in thirds.',
    limits: 'Shows where goals went in, not where the shots came from.',
    source: 'src/game/stats.ts',
  },
  position: {
    technique: 'Time-weighted occupancy grid',
    how: 'Each simulation step adds its duration to one cell of a 3 × 3 grid over your half, giving a heatmap of time rather than of samples.',
    limits: 'A coarse grid, which keeps records small at the cost of detail.',
    source: 'src/game/stats.ts',
  },
  ranking: {
    technique: 'Per-player aggregation and percentile rank',
    how: 'Matches are grouped by player so that each person counts once, however much they play. A rank appears only with at least 5 other players.',
    limits: 'Uses the 200 most recent matches, and a browser is only a stand-in for a person.',
    source: 'src/game/compare.ts',
  },
  adaptive: {
    technique: 'Behaviour profiling mapped to opponent parameters',
    how: 'Your shot speed, attack rate, forward play, side preference and lunging set the computer’s speed, eagerness, waiting position and how hard it drives through the puck.',
    limits: 'Imitates your tendencies with a hand-written mapping. It is not a model trained on your moves.',
    source: 'src/game/analytics.ts',
  },
  pipeline: {
    technique: 'Event instrumentation and data validation',
    how: 'The physics engine emits events, which are collected into a versioned record per match with one row per shot. Shared records pass database rules on write and are checked again on read.',
    limits: 'Rules check shape and size, so invented results are still possible.',
    source: 'docs/game-analytics.md',
  },
} satisfies Record<string, Method>;
