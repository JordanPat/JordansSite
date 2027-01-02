import React, { useState } from 'react';
import { aggression } from './analytics';
import { Conceded, WinRates } from './charts';
import { Config, loadEveryone } from './share';
import { Match, summarize } from './stats';

const MIN_PLAYERS = 5;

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

const Everyone: React.FC<{ config: Config; mine: Match[] }> = ({ config, mine }) => {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle');

  // Loaded on request, which also keeps database reads low.
  const load = () => {
    setStatus('loading');
    loadEveryone(config).then(
      (loaded) => {
        setMatches(loaded);
        setStatus('idle');
      },
      () => setStatus('failed'),
    );
  };

  const summary = matches && summarize(matches);
  const comparison = matches && compare(mine, matches);

  return (
    <section className="insights" aria-labelledby="everyone-title">
      <h3 id="everyone-title">Everyone’s stats</h3>
      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={load} disabled={status === 'loading'}>
        {matches ? 'Refresh' : 'Show everyone’s stats'}
      </button>
      <p role="status" className="muted">
        {status === 'loading' && 'Loading…'}
        {status === 'failed' && 'Couldn’t load the stats. Try again later.'}
      </p>
      {matches && matches.length === 0 && <p>No shared matches yet.</p>}
      {matches && matches.length > 0 && summary && comparison && (
        <>
          <p>
            {matches.length} recent matches from {new Set(matches.map((m) => m.playerId)).size} players.
          </p>
          <WinRates rows={summary.byDifficulty} />
          <p className="muted">
            The ranges treat every match as independent. One person playing often makes the real
            uncertainty wider.
          </p>
          <p>
            {comparison.below === null
              ? `A comparison of aggression scores appears once you have a score and ${MIN_PLAYERS} other players do (${comparison.others} so far).`
              : `You play more aggressively than ${comparison.below}% of ${comparison.others} other players.`}
          </p>
          <Conceded title="Goals players conceded" conceded={summary.conceded} />
        </>
      )}
    </section>
  );
};

export default Everyone;
