import React from 'react';
import { Match, summarize } from './stats';

const percent = (share: number) => `${Math.round(share * 100)}%`;
const shade = (share: number) => ({
  background: `rgba(14, 165, 233, ${Math.min(0.6, share)})`,
});

const Insights: React.FC<{ matches: Match[]; onReset: () => void }> = ({ matches, onReset }) => {
  const { completed, abandoned, byDifficulty, margins, conceded, zoneShare } = summarize(matches);
  const goals = conceded.reduce((a, b) => a + b, 0);

  return (
    <section className="insights" aria-labelledby="insights-title">
      <h3 id="insights-title">Your stats</h3>
      <p className="muted">Saved only in this browser. Nothing about your matches is sent to a server.</p>
      {matches.length === 0 ? (
        <p>Play a match to see your stats.</p>
      ) : (
        <>
          <p>
            {completed} finished, {abandoned} unfinished.
          </p>
          <table className="table table-sm">
            <thead>
              <tr><th>Difficulty</th><th>Won</th><th>Likely win rate (95%)</th></tr>
            </thead>
            <tbody>
              {byDifficulty.map(({ difficulty, n, wins, interval }) => (
                <tr key={difficulty}>
                  <td>{difficulty}</td>
                  <td>{n ? `${wins} of ${n}` : '—'}</td>
                  <td>{n ? `${percent(interval[0])} to ${percent(interval[1])}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {margins.length > 1 && (
            <p>
              Score margin, last {Math.min(10, margins.length)} finished matches:{' '}
              {margins.slice(-10).map(({ margin }) => (margin > 0 ? `+${margin}` : margin)).join(', ')}
            </p>
          )}
          <h4>Goals you conceded ({goals})</h4>
          <div className="heatmap">
            {['Left', 'Centre', 'Right'].map((side, i) => (
              <div key={side} style={shade(goals ? conceded[i] / goals : 0)}>
                {side}
                <strong>{conceded[i]}</strong>
              </div>
            ))}
          </div>
          <h4>Where your paddle spends time</h4>
          <p className="muted">Your half, with your goal at the bottom.</p>
          <div className="heatmap">
            {zoneShare.map((share, i) => (
              <div key={i} style={shade(share)}>{percent(share)}</div>
            ))}
          </div>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onReset}>
            Reset my data
          </button>
        </>
      )}
    </section>
  );
};

export default Insights;
