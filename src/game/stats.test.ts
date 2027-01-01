import { HEIGHT, WIDTH, newGame, step } from './physics';
import { Recorder, loadMatches, resetData, summarize, wilson } from './stats';

const end = { difficulty: 'easy', input: 'mouse', completed: true, score: { player: 7, cpu: 3 } } as const;
const paddle = { x: 10, y: HEIGHT - 10, vx: 0, vy: 0 };

beforeEach(resetData);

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
  expect(recorder.save(end)).toBe(false);

  recorder.tick([{ type: 'hit' }, { type: 'goal', scorer: 'cpu', x: WIDTH / 2 }], paddle, true, 2);
  expect(recorder.save(end)).toBe(true);
  expect(recorder.save(end)).toBe(false);

  const second = new Recorder();
  second.tick([{ type: 'hit' }], paddle, false, 1);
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
