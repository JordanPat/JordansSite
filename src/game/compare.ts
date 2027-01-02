import { aggression } from './analytics';
import type { Match } from './stats';

export const MIN_PLAYERS = 5;

/** Where your aggression score sits among other players, one score per player. */
export function compare(mine: Match[], everyone: Match[]) {
  const me = mine[mine.length - 1]?.playerId;
  const byPlayer = new Map<string, Match[]>();
  for (const match of everyone) {
    if (match.playerId !== me) byPlayer.set(match.playerId, [...(byPlayer.get(match.playerId) ?? []), match]);
  }
  const others = [...byPlayer.values()].flatMap((matches) => aggression(matches)?.score ?? []);
  const own = aggression(mine)?.score;
  const below =
    own === undefined || others.length < MIN_PLAYERS
      ? null
      : Math.round((others.filter((score) => score < own).length / others.length) * 100);
  return { others: others.length, below };
}
