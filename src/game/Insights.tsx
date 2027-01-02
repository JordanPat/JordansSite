import React from 'react';
import { Aggression, aggression } from './analytics';
import { Conceded, WinRates, percent, shade } from './charts';
import { Match, summarize } from './stats';

const Style: React.FC<{ title: string; value: Aggression }> = ({ title, value }) => (
  <>
    <h4>
      {title}: {value.score} of 100
    </h4>
    <ul className="signals">
      {value.parts.map(({ label, score, raw }) => (
        <li key={label}>
          <span>{label}</span>
          <span className="bar" aria-hidden="true">
            <span style={{ width: `${score}%` }} />
          </span>
          <strong>{score}</strong>
          <small className="muted">{raw}</small>
        </li>
      ))}
    </ul>
  </>
);

interface Props {
  matches: Match[];
  shared: boolean;
  onReset: () => void;
}

const Insights: React.FC<Props> = ({ matches, shared, onReset }) => {
  const { completed, abandoned, byDifficulty, margins, conceded, zoneShare } = summarize(matches);
  const overall = aggression(matches);
  const latest = matches.length > 1 ? aggression(matches.slice(-1)) : null;

  return (
    <section className="insights" aria-labelledby="insights-title">
      <h3 id="insights-title">Your stats</h3>
      <p className="muted">
        {shared
          ? 'Saved in this browser and shared anonymously.'
          : 'Saved only in this browser. Your matches are not being sent anywhere.'}
      </p>
      {matches.length === 0 ? (
        <p>Play a match to see your stats.</p>
      ) : (
        <>
          <p>
            {completed} finished, {abandoned} unfinished.
          </p>
          <WinRates rows={byDifficulty} />
          {margins.length > 1 && (
            <p>
              Score margin, last {Math.min(10, margins.length)} finished matches:{' '}
              {margins.slice(-10).map(({ margin }) => (margin > 0 ? `+${margin}` : margin)).join(', ')}
            </p>
          )}
          {overall ? (
            <>
              <Style title="Aggression score" value={overall} />
              {latest && <p>Last match alone: {latest.score} of 100.</p>}
              <p className="muted">From {overall.shots} hits across your matches.</p>
            </>
          ) : (
            <p>Hit the puck a few more times to get an aggression score.</p>
          )}
          <Conceded title="Goals you conceded" conceded={conceded} />
          <h4>Where your paddle spends time</h4>
          <p className="muted">Your half, with your goal at the bottom.</p>
          <div className="heatmap">
            {zoneShare.map((share, i) => (
              <div key={i} style={shade(share)}>{percent(share)}</div>
            ))}
          </div>
          <details className="method">
            <summary>How this is calculated</summary>
            <p>
              <strong>Aggression</strong> is an index chosen for this game, not a measured truth. It is
              the average of four signals, each scaled to 100: time in the front third (half your time
              scores 100), hits per minute (30 scores 100), average puck speed after your hit (the top
              speed scores 100) and the share of hits made while moving forward.
            </p>
            <p>
              <strong>Win chance</strong> treats each point as a weighted coin flip. The weight comes
              from the score so far, starting at even, and the chance is that of reaching 7 first. It
              ignores difficulty and how you are playing.
            </p>
          </details>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onReset}>
            Reset my data
          </button>
        </>
      )}
    </section>
  );
};

export default Insights;
