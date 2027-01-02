import { HEIGHT, PROFILES, WIDTH, newGame, step } from './physics';
import { adaptiveProfile, aggression, winProbability } from './analytics';
import { Recorder, loadMatches, resetData, summarize, wilson } from './stats';

const end = { difficulty: 'easy', input: 'mouse', completed: true, score: { player: 7, cpu: 3 } } as const;
const paddle = { x: 10, y: HEIGHT - 10, vx: 0, vy: 0 };

const hit = { type: 'hit', x: 200, y: 500, vx: 0, vy: -425, lunge: true } as const;

beforeEach(resetData);

test('shots record what happened next, and a long contact is one shot', () => {
  const recorder = new Recorder();
  recorder.tick([hit], paddle, false, 0.1);
  recorder.tick([hit], paddle, false, 0.1);
  recorder.tick([{ type: 'cpuHit' }], paddle, false, 1);
  recorder.tick([hit], paddle, false, 1);
  recorder.tick([{ type: 'goal', scorer: 'player', x: WIDTH / 2 }], paddle, false, 1);
  recorder.save(end);
  expect(loadMatches()[0].shots?.map((s) => s.outcome)).toEqual(['returned', 'goal']);
});

test('aggression needs a few shots and averages its four signals', () => {
  const recorder = new Recorder();
  for (let i = 0; i < 5; i++) recorder.tick([hit], { ...paddle, y: HEIGHT / 2 + 30 }, false, 4);
  recorder.save(end);
  const result = aggression(loadMatches());
  // All time up front (100), 15 hits a minute (50), half top speed (50), all lunges (100).
  expect(result?.parts.map((p) => p.score)).toEqual([100, 50, 50, 100]);
  expect(result?.score).toBe(75);
  expect(aggression([])).toBeNull();
});

test('win chance starts even and ends certain', () => {
  expect(winProbability(0, 0)).toBeCloseTo(0.5);
  expect(winProbability(3, 1)).toBeGreaterThan(0.7);
  expect(winProbability(5, 3)).toBe(1);
  expect(winProbability(2, 5)).toBe(0);
});

test('the simulation reports a goal', () => {
  const state = newGame();
  state.cpu.x = 28;
  state.puck = { x: WIDTH / 2 + 60, y: 5, vx: 0, vy: -800 };
  const events = [];
  for (let i = 0; i < 10; i++) events.push(...step(state, { x: 200, y: HEIGHT }, 'easy', 1 / 120));
  expect(events).toContainEqual(expect.objectContaining({ type: 'goal', scorer: 'player' }));
});

test('a match is recorded from the first hit, once, under the same player', () => {
  const recorder = new Recorder();
  recorder.tick([], paddle, false, 1);
  expect(recorder.save(end)).toBeNull();

  recorder.tick([hit, { type: 'goal', scorer: 'cpu', x: WIDTH / 2 }], paddle, true, 2);
  expect(recorder.save(end)).toMatchObject({ matchNumber: 1 });
  expect(recorder.save(end)).toBeNull();

  const second = new Recorder();
  second.tick([hit], paddle, false, 1);
  second.save({ ...end, completed: false });

  const [a, b] = loadMatches();
  expect([a.matchNumber, b.matchNumber]).toEqual([1, 2]);
  expect(b.playerId).toBe(a.playerId);
  expect(a).toMatchObject({ durationS: 2, hits: 1, prediction: true });

  const summary = summarize([a, b]);
  expect(summary).toMatchObject({ completed: 1, abandoned: 1, conceded: [0, 1, 0] });
  expect(summary.zoneShare[6]).toBe(1);
});

test('the win rate interval is wide with little data', () => {
  const [low, high] = wilson(1, 1);
  expect(low).toBeCloseTo(0.21, 1);
  expect(high).toBe(1);
});

test('the adaptive opponent is medium until it has seen enough, then copies your style', () => {
  expect(adaptiveProfile([])).toEqual(PROFILES.medium);
  const recorder = new Recorder();
  for (let i = 0; i < 5; i++) recorder.tick([hit], { ...paddle, y: HEIGHT / 2 + 30 }, false, 4);
  recorder.save(end);
  // Forward, lunging, and on the left, at half the top speed.
  expect(adaptiveProfile(loadMatches())).toMatchObject({ speed: 300, home: { x: 120, y: 190 }, charge: 60 });
});
