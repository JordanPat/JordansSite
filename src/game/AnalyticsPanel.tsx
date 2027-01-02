import React, { useState } from 'react';
import { Offcanvas } from 'react-bootstrap';
import { Aggression, adaptiveProfile, aggression, playStyle, winProbability } from './analytics';
import { Conceded, WinRates, percent, shade } from './charts';
import { compare, MIN_PLAYERS } from './compare';
import MetricCard from './MetricCard';
import { methods } from './methods';
import { Config, loadEveryone } from './share';
import { Match, summarize } from './stats';

const NONE = 'Play a match to fill this in.';

const Style: React.FC<{ value: Aggression }> = ({ value }) => (
  <>
    <p className="headline">{value.score} of 100</p>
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
    <p className="muted">From {value.shots} hits.</p>
  </>
);

const Opponent: React.FC<{ matches: Match[] }> = ({ matches }) => {
  const { speed, engage, home, charge } = adaptiveProfile(matches);
  return (
    <>
      <p>Your mirror would play like this:</p>
      <ul>
        <li>Paddle speed {speed} (medium is 280)</li>
        <li>Chases pucks slower than {engage} (medium is 320)</li>
        <li>Waits {home.y} from its goal (medium is 75)</li>
        <li>Drives {charge} through the puck (medium is 0)</li>
      </ul>
    </>
  );
};

const Yours: React.FC<{ matches: Match[]; onReset: () => void }> = ({ matches, onReset }) => {
  const { completed, abandoned, byDifficulty, margins, conceded, zoneShare } = summarize(matches);
  const style = aggression(matches);
  const played = matches.length > 0;

  return (
    <>
      <MetricCard title="Win rate" method={methods.winRate}>
        <p>{completed} finished, {abandoned} unfinished.</p>
        <WinRates rows={byDifficulty} />
      </MetricCard>
      <MetricCard title="Aggression score" method={methods.aggression}>
        {style ? <Style value={style} /> : <p>Hit the puck a few more times to get a score.</p>}
      </MetricCard>
      <MetricCard title="Adaptive opponent" method={methods.adaptive}>
        {playStyle(matches) ? (
          <Opponent matches={matches} />
        ) : (
          <p>Hit the puck a few more times and the adaptive level will copy your style.</p>
        )}
      </MetricCard>
      <MetricCard title="Score margin" method={methods.margins}>
        {margins.length ? (
          <p className="headline">
            {margins.slice(-10).map(({ margin }) => (margin > 0 ? `+${margin}` : margin)).join(', ')}
          </p>
        ) : (
          <p>Finish a match to see your margin.</p>
        )}
      </MetricCard>
      <MetricCard title="Weak spots" method={methods.conceded}>
        {played ? <Conceded title="Goals you conceded" conceded={conceded} /> : <p>{NONE}</p>}
      </MetricCard>
      <MetricCard title="Paddle position" method={methods.position}>
        {played ? (
          <>
            <p className="muted">Your half, with your goal at the bottom.</p>
            <div className="heatmap">
              {zoneShare.map((share, i) => (
                <div key={i} style={shade(share)}>{percent(share)}</div>
              ))}
            </div>
          </>
        ) : (
          <p>{NONE}</p>
        )}
      </MetricCard>
      {played && (
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onReset}>
          Reset my data
        </button>
      )}
    </>
  );
};

const All: React.FC<{ mine: Match[]; everyone: Match[] }> = ({ mine, everyone }) => {
  if (everyone.length === 0) return <p>No shared matches yet.</p>;
  const { byDifficulty, conceded } = summarize(everyone);
  const { below, others } = compare(mine, everyone);

  return (
    <>
      <p>
        {everyone.length} recent matches from {new Set(everyone.map((m) => m.playerId)).size} players.
      </p>
      <MetricCard title="Everyone’s win rate" method={methods.winRate}>
        <WinRates rows={byDifficulty} />
      </MetricCard>
      <MetricCard title="Your aggression rank" method={methods.ranking}>
        {below === null ? (
          <p>
            Appears once you have a score and {MIN_PLAYERS} other players do ({others} so far).
          </p>
        ) : (
          <p className="headline">
            More aggressive than {below}% of {others} other players
          </p>
        )}
      </MetricCard>
      <MetricCard title="Where players concede" method={methods.conceded}>
        <Conceded title="Goals conceded" conceded={conceded} />
      </MetricCard>
    </>
  );
};

interface Props {
  show: boolean;
  wide: boolean;
  onHide: () => void;
  matches: Match[];
  score: { player: number; cpu: number };
  sharing: boolean;
  onShare: (on: boolean) => void;
  config: Config | null;
  onReset: () => void;
}

const AnalyticsPanel: React.FC<Props> = ({ show, wide, onHide, matches, score, sharing, onShare, config, onReset }) => {
  const [scope, setScope] = useState<'you' | 'everyone'>('you');
  // Kept here, not in the drawer, so closing it doesn't throw away what was loaded.
  const [everyone, setEveryone] = useState<Match[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle');

  // Loaded on request, which keeps database reads low.
  const load = () => {
    if (!config) return;
    setStatus('loading');
    loadEveryone(config).then(
      (loaded) => {
        setEveryone(loaded);
        setStatus('idle');
      },
      () => setStatus('failed'),
    );
  };

  const showEveryone = () => {
    setScope('everyone');
    load();
  };

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      responsive="lg"
      placement="end"
      className="analytics-panel"
      aria-labelledby="analytics-title"
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title as="h3" id="analytics-title">Match analytics</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="insights">
        {/* The drawer header is hidden when the pane sits beside the table. */}
        {wide && <h3>Match analytics</h3>}
        {config && (
          <div className="scope">
            <button type="button" className="chip" aria-pressed={scope === 'you'} onClick={() => setScope('you')}>
              You
            </button>
            <button type="button" className="chip" aria-pressed={scope === 'everyone'} onClick={showEveryone}>
              Everyone
            </button>
          </div>
        )}
        {scope === 'you' ? (
          <>
            <MetricCard title="Win chance" method={methods.winChance}>
              <p className="headline">{Math.round(winProbability(score.player, score.cpu) * 100)}%</p>
              <p className="muted">
                At {score.player} : {score.cpu} in the current match.
              </p>
            </MetricCard>
            <Yours matches={matches} onReset={onReset} />
          </>
        ) : (
          <>
            <p role="status" className="muted">
              {status === 'loading' && 'Loading…'}
              {status === 'failed' && 'Couldn’t load the stats. Try again later.'}
            </p>
            {everyone && <All mine={matches} everyone={everyone} />}
          </>
        )}
        <MetricCard title="How the data is collected" method={methods.pipeline}>
          <p>Every match and shot is recorded as you play.</p>
        </MetricCard>
        {config && (
          <div className="share-choice">
            <label>
              <input type="checkbox" checked={sharing} onChange={(e) => onShare(e.target.checked)} /> Share my
              matches anonymously
            </label>
            <details>
              <summary>What’s shared</summary>
              Scores and how you played, with a random ID, go to a public database. Records already
              shared stay there after you reset or opt out.
            </details>
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default AnalyticsPanel;
