// Pieces used by both the personal and the everyone panels.
import React from 'react';
import { summarize } from './stats';

type Summary = ReturnType<typeof summarize>;

export const percent = (share: number) => `${Math.round(share * 100)}%`;
export const shade = (share: number) => ({
  background: `rgba(14, 165, 233, ${Math.min(0.6, share)})`,
});

export const WinRates: React.FC<{ rows: Summary['byDifficulty'] }> = ({ rows }) => (
  <table className="table table-sm">
    <thead>
      <tr><th>Difficulty</th><th>Won</th><th>Likely win rate (95%)</th></tr>
    </thead>
    <tbody>
      {rows.map(({ difficulty, n, wins, interval }) => (
        <tr key={difficulty}>
          <td>{difficulty}</td>
          <td>{n ? `${wins} of ${n}` : 'none yet'}</td>
          <td>{n ? `${percent(interval[0])} to ${percent(interval[1])}` : 'none yet'}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

export const Conceded: React.FC<{ title: string; conceded: number[] }> = ({ title, conceded }) => {
  const goals = conceded.reduce((a, b) => a + b, 0);
  return (
    <>
      <h4>{title} ({goals})</h4>
      <div className="heatmap">
        {['Left', 'Centre', 'Right'].map((side, i) => (
          <div key={side} style={shade(goals ? conceded[i] / goals : 0)}>
            {side}
            <strong>{conceded[i]}</strong>
          </div>
        ))}
      </div>
    </>
  );
};
