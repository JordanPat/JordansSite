import { HEIGHT, PADDLE_R, PROFILES, WIDTH, newGame, step, winner } from './physics';

// A deliberately weak player: slides along near its goal under the puck, and nudges it when it's close.
function play(level: keyof typeof PROFILES, seed: number) {
  const state = newGame();
  const dt = 1 / 120;
  for (let i = 0; i < 120 * 600 && !winner(state); i++) {
    const { puck } = state;
    const near = puck.y > HEIGHT / 2;
    const wobble = Math.sin(i / 90 + seed) * 45;
    const target = near && Math.abs(puck.vy) < 250
      ? { x: puck.x + wobble / 3, y: puck.y - 10 }
      : { x: puck.x + wobble, y: HEIGHT - PADDLE_R - 40 };
    step(state, { x: Math.min(WIDTH, target.x), y: target.y }, level, dt);
  }
  return state.score;
}

test('gimme is much harder to lose than medium', () => {
  const seeds = [0, 1, 2, 3, 4, 5, 6, 7];
  const tally = (level: keyof typeof PROFILES) => {
    const scores = seeds.map((seed) => play(level, seed));
    return {
      lost: scores.filter((s) => s.cpu > s.player).length,
      for: scores.reduce((t, s) => t + s.player, 0),
      against: scores.reduce((t, s) => t + s.cpu, 0),
    };
  };
  const results = { gimme: tally('gimme'), easy: tally('easy'), medium: tally('medium'), hard: tally('hard') };
  expect(results.gimme.lost).toBe(0);
  expect(results.gimme.against).toBeLessThan(results.medium.against);
});
