import { HEIGHT, PADDLE_R, PUCK_R, WIDTH, WIN_SCORE, newGame, predictX, step, winner } from './physics';

const DT = 1 / 120;
const rest = { x: WIDTH / 2, y: HEIGHT };

test('prediction reflects off the side walls', () => {
  // One bounce off the right wall on the way up.
  const x = predictX({ x: 300, y: 300, vx: 200, vy: -200 }, 100);
  expect(x).toBeCloseTo(2 * (WIDTH - PUCK_R) - 500);
  expect(predictX({ x: 100, y: 300, vx: 0, vy: 200 }, 100)).toBeNull();
});

test('a puck through the top goal scores for the player', () => {
  const state = newGame();
  state.cpu.x = PADDLE_R;
  state.puck = { x: WIDTH / 2 + 60, y: 5, vx: 0, vy: -800 };
  for (let i = 0; i < 10; i++) step(state, rest, 'easy', DT);
  expect(state.score).toEqual({ player: 1, cpu: 0 });
});

test('a puck trapped in a corner is served again', () => {
  const state = newGame();
  state.puck = { x: WIDTH - PUCK_R, y: PUCK_R, vx: 0, vy: 0 };
  for (let i = 0; i < 120 * 8; i++) step(state, rest, 'medium', DT);
  expect(state.puck.x).toBeLessThan(WIDTH - 2 * PUCK_R);
});

test('the computer scores against an idle player and play stays in bounds', () => {
  const state = newGame();
  const corner = { x: 0, y: HEIGHT };
  state.puck = { x: 120, y: 200, vx: 90, vy: -60 };
  for (let i = 0; i < 120 * 300 && !winner(state); i++) {
    step(state, corner, 'medium', DT);
    expect(state.puck.x).toBeGreaterThanOrEqual(PUCK_R);
    expect(state.puck.x).toBeLessThanOrEqual(WIDTH - PUCK_R);
    expect(state.cpu.y).toBeLessThanOrEqual(HEIGHT / 2 - PADDLE_R);
    // Put a resting serve back in the computer's half, as the player never touches it.
    if (state.puck.vy === 0 && state.puck.y > HEIGHT / 2) state.puck.y = HEIGHT / 2 - 90;
  }
  expect(state.score.cpu).toBe(WIN_SCORE);
});
