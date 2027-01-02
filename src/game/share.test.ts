import { compare } from './compare';
import { countMatches, fromFields, setSharing, shareMatch, toFields } from './share';
import type { Match } from './stats';

const shot = { x: 1, y: 2, vx: 0, vy: -425, lunge: true, t: 1, outcome: 'goal' } as const;
const match: Match = {
  v: 2, playerId: 'me', sessionId: 's', matchNumber: 1, startedAt: '2027-01-01T00:00:00.000Z',
  durationS: 60, difficulty: 'easy', input: 'mouse', prediction: false, completed: true,
  playerScore: 7, cpuScore: 2, hits: 5, reserves: 0,
  goals: [{ scorer: 'cpu', x: 0.5, t: 3 }], zones: [1, 1, 1, 0, 0, 0, 0, 0, 0],
  shots: Array(5).fill(shot),
};
const config = { projectId: 'demo', apiKey: 'key' };

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

test('a record survives the round trip, and junk is rejected', () => {
  expect(fromFields(toFields(match))).toEqual(match);
  expect(fromFields({})).toBeNull();
  expect(fromFields({ ...toFields(match), detail: { stringValue: '{"zones":1}' } })).toBeNull();
});

test('uploads unless the player has opted out', async () => {
  const send = vi.fn().mockResolvedValue({});
  vi.stubGlobal('fetch', send);
  await shareMatch(match, config);
  const body = JSON.parse(send.mock.calls[0][1].body);
  expect(body.writes[0].update.name).toBe('projects/demo/databases/(default)/documents/matches/s-1');

  setSharing(false);
  await shareMatch(match, config);
  await shareMatch(match, null);
  expect(send).toHaveBeenCalledTimes(1);
});

test('compares your score once enough other players have one', () => {
  const others = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ ...match, playerId: `p${i}`, shots: Array(5).fill({ ...shot, lunge: false }) }));
  expect(compare([match], [match, ...others(4)])).toEqual({ others: 4, below: null });
  expect(compare([match], others(5))).toEqual({ others: 5, below: 100 });
});

test('counts every shared match, a page at a time', async () => {
  const pages = [{ documents: Array(200).fill({}), nextPageToken: 'a b' }, { documents: [{}, {}] }];
  const get = vi.fn().mockImplementation(async () => ({ ok: true, json: async () => pages.shift() }));
  vi.stubGlobal('fetch', get);
  expect(await countMatches(config)).toBe(202);
  expect(get.mock.calls[1][0]).toContain('pageToken=a%20b');
});
